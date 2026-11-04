import * as THREE from 'three';
import { CONFIG } from '../config';
import { AudioManager } from '../audio/AudioManager';
import { loadCharacter } from '../character/CharacterLoader';
import { Player } from '../entities/Player';
import { InteractionSystem } from '../interaction/InteractionSystem';
import { CameraRig } from '../render/CameraRig';
import { Lighting } from '../render/Lighting';
import { sharedUniforms } from '../render/materials';
import { PixelRenderer } from '../render/PixelRenderer';
import { TrampleField } from '../render/TrampleField';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { UI } from '../ui/UI';
import { World } from '../world/World';
import { EventBus } from './EventBus';
import { Input } from './Input';
import { Ranch } from '../creatures/Ranch';
import type { Horse } from '../creatures/Horse';
import { hipsHeight } from '../character/RideClip';
import { QuestLog } from '../quests/QuestLog';
import { DinoMuseumInterior } from '../interiors/DinoMuseumInterior';
import { TeethMuseumInterior } from '../interiors/TeethMuseumInterior';
import type { Interior, InteriorHooks } from '../interiors/common';
import { modelUrl } from './assets';
import { AirfieldPlanes } from '../world/AirfieldPlanes';
import { HeroTrees } from '../world/HeroTrees';
import { MapRenderer } from '../ui/MapRenderer';
import { FullMap, Minimap, type MapPose } from '../ui/MapUI';
import { ISLAND_BOUNDS } from '../world/Layout';

type GameState = 'loading' | 'title' | 'playing' | 'paused';

/** Owns every system and runs the main loop. */
export class Game {
  private state: GameState = 'loading';
  private scene = new THREE.Scene();
  private pixel: PixelRenderer;
  private cameraRig: CameraRig;
  private lighting: Lighting;
  private input = new Input();
  private bus = new EventBus();
  private interactions = new InteractionSystem();
  private audio = new AudioManager();
  private ui: UI;
  private world!: World;
  private player!: Player;
  private clock = new THREE.Clock();
  private time = 0;
  private rafId = 0;
  private lastPrompt: string | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.pixel = new PixelRenderer(canvas);
    this.cameraRig = new CameraRig(this.pixel, canvas);
    this.lighting = new Lighting(this.scene);
    this.scene.background = new THREE.Color(CONFIG.render.clearColor);
    this.scene.fog = new THREE.Fog(CONFIG.render.clearColor, CONFIG.render.fogNear, CONFIG.render.fogFar);
    // Soft studio-style reflections for the character's PBR material (the
    // toon-shaded world ignores the environment map).
    const pmrem = new THREE.PMREMGenerator(this.pixel.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.45;
    sharedUniforms.uTrample.value = this.trample.texture;
    pmrem.dispose();

    this.ui = new UI(
      {
        onPlay: () => void this.play(),
        onResume: () => this.setPaused(false),
        onRestart: () => this.restart(),
        onVolume: (k, v) => this.audio.setVolume(k, v),
        onToggleMute: () => this.ui.setMuted(this.audio.toggleMute()),
        onClick: () => this.audio.click(),
      },
      this.audio.settings,
    );

    window.addEventListener('resize', this.onResize);
    document.addEventListener('visibilitychange', this.onVisibility);
    window.addEventListener('pagehide', this.onPageHide);
    // Also catches the game's frame being hidden or closed inside a host page
    // (e.g. an embedded panel), where visibilitychange may never fire.
    this.viewObserver = new IntersectionObserver(([entry]) => this.setVisible(entry.isIntersecting));
    this.viewObserver.observe(canvas);
    this.onResize();
    this.wireEvents();
  }

  async init(): Promise<void> {
    this.ui.setLoadingProgress(0.05, 'Growing trees…');
    await nextFrame();
    this.world = new World(this.interactions, this.bus);
    this.scene.add(this.world.root);
    this.cameraRig.obstacleTest = (ax, az, bx, bz, r) => this.world.collision.cameraClearance(ax, az, bx, bz, r);

    this.ui.setLoadingProgress(0.2, 'Drawing the map…');
    await nextFrame();
    const map = new MapRenderer({
      extent: this.world.ground.extent,
      dots: this.world.mapDots,
      places: this.world.places,
      slots: this.world.airfield.slots,
    });
    const uiRoot = document.getElementById('ui-root')!;
    this.minimap = new Minimap(uiRoot, map, this.world.places, () => this.toggleMap(true));
    this.fullMap = new FullMap(uiRoot, map, this.world.places, ISLAND_BOUNDS);
    this.quests.onChange = (q) => this.ui.setQuest(q ? { title: q.title, objective: q.objective } : null);
    this.quests.onToast = (kicker, title) => {
      this.ui.toast(kicker, title);
      this.audio.chime('open');
    };

    this.ui.setLoadingProgress(0.25, 'Waking up the explorer…');
    const character = await loadCharacter(modelUrl(CONFIG.assets.character), (f) =>
      this.ui.setLoadingProgress(0.25 + f * 0.7, 'Waking up the explorer…'),
    );
    this.riderHips = hipsHeight(character.model);
    this.player = new Player(character, this.input, this.world.collision, (f, r) => this.cameraRig.groundAxes(f, r));
    this.player.anim.onFootstep = () => {
      const p = this.player.root.position;
      // Raised floors (steps, porches, benches) sound like stone/wood rather than grass.
      const surface = this.inside || p.y > 0.05 ? 'stone' : this.world.surfaceAt(p.x, p.z);
      this.bus.emit('footstep', { surface, running: this.player.anim.current === 'run' });
    };
    this.player.onJump = () => this.audio.jump();
    this.player.onLand = (impact) => {
      const p = this.player.root.position;
      if (impact > 2) this.audio.land(Math.min(1, impact / 10));
      if (p.y < 0.05) this.trample.stamp(p.x, p.z, 0.65, this.time);
    };
    this.scene.add(this.player.root);

    // Title shot: camera in front of the character so you see their face.
    this.cameraRig.snapTo(this.player.root.position, this.player.yaw + Math.PI);
    this.updateFollowers();
    // Warm up shaders so the first played frame doesn't hitch.
    this.pixel.renderer.compile(this.scene, this.cameraRig.camera);

    this.ui.setLoadingProgress(1, 'Ready!');
    this.state = 'title';
    this.player.enabled = false;
    this.ui.showTitle();
    this.clock.start();
    this.loop();

    // The ranch (15 horses + the cowboy) streams in after the island is up.
    this.ranch = new Ranch(this.world.ranchGrounds, this.world.collision, this.interactions, this.player.root.position, {
      converse: (speaker, lines, onEnd) => this.startConversation(speaker, lines, onEnd),
      message: (title, text) => {
        this.ui.showDialog(title, text, CONFIG.interaction.messageDuration + 1);
        this.audio.chime('open');
      },
      mount: (horse) => this.mount(horse),
      dismount: () => this.dismount(),
      riding: () => this.riding,
    }, this.quests);
    this.scene.add(this.ranch.root);
    void this.ranch.load();

    // The big modelled trees and the airfield's jets stream in the same way.
    this.heroTrees = new HeroTrees(this.world.heroTreeSpots);
    this.scene.add(this.heroTrees.root);
    this.planes = new AirfieldPlanes(this.world.airfield.slots);
    this.scene.add(this.planes.root);
    void this.heroTrees.load().then(() => this.planes!.load());

    // Building interiors (hidden until entered; exhibits load on first visit).
    const hooks: InteriorHooks = {
      converse: (speaker, lines, onEnd) => this.startConversation(speaker, lines, onEnd),
      leave: () => void this.leaveInterior(),
    };
    for (const interior of [
      new DinoMuseumInterior(this.world.collision, this.interactions, hooks),
      new TeethMuseumInterior(this.world.collision, this.interactions, hooks),
    ]) {
      this.interiors.set(interior.id, interior);
      this.world.walkableAreas.push(interior.area);
      this.scene.add(interior.root);
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('pagehide', this.onPageHide);
    this.viewObserver.disconnect();
    this.input.dispose();
    this.bus.clear();
    this.world?.dispose();
    this.ranch?.dispose();
    this.heroTrees?.dispose();
    this.planes?.dispose();
    for (const i of this.interiors.values()) i.dispose();
    this.trample.dispose();
    this.audio.dispose();
    this.cameraRig.dispose();
    this.scene.environment?.dispose();
    this.pixel.dispose();
  }

  // ---------------------------------------------------------------------------

  private async play(): Promise<void> {
    if (this.state !== 'title') return;
    this.state = 'playing';
    this.player.enabled = true;
    this.input.reset();
    this.ui.hideTitle();
    this.minimap?.setVisible(true);
    this.cameraRig.swingTo(this.player.yaw);
    await this.audio.start();
  }

  private setPaused(paused: boolean): void {
    if (paused && this.state !== 'playing') return;
    if (!paused && this.state !== 'paused') return;
    this.state = paused ? 'paused' : 'playing';
    this.input.reset();
    this.ui.showPause(paused);
    this.audio.setPaused(paused);
    if (paused) {
      this.ui.setPrompt(null);
      this.lastPrompt = null;
    }
  }

  private restart(): void {
    // Abort any door cutscene in progress, and come back outside.
    if (this.transitioning) {
      this.cutscene++;
      this.endCutscene();
      void this.ui.fadeIn();
    }
    if (this.inside) void this.leaveInterior(true);
    this.ranch?.reset();
    this.player.respawn();
    this.endConversation();
    this.trample.reset();
    this.cameraRig.snapTo(this.player.root.position, this.player.yaw);
    this.ui.hideDialog();
    this.ui.setPrompt(null);
    this.lastPrompt = null;
    this.setPaused(false);
  }

  private wireEvents(): void {
    this.bus.on('enter-building', ({ buildingId, label }) => {
      const interior = this.interiors.get(buildingId);
      if (interior) {
        void this.enterInterior(interior);
        return;
      }
      this.ui.showDialog(label, `${label} — Coming Soon! The doors will open in the next chapter of the adventure.`, CONFIG.interaction.messageDuration + 1);
      this.audio.chime('open');
    });
    this.bus.on('read-sign', ({ title, pages }) => this.startConversation(title, pages, () => {}));
    this.bus.on('interact', ({ label }) => {
      this.ui.showDialog('Welcome Sign', label, CONFIG.interaction.messageDuration + 2);
      this.audio.chime('open');
    });
    this.bus.on('footstep', ({ surface, running }) => this.audio.footstep(surface, running));
  }

  private loop = (): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.update(dt);
    this.pixel.render(this.scene, this.cameraRig.camera, this.cameraRig.subTexelOffset);
    this.input.endFrame();
  };

  private update(dt: number): void {
    // The open map takes Esc / Tab first.
    if (this.fullMap?.open && (this.input.wasPressed('pause') || this.input.wasPressed('map'))) this.toggleMap(false);
    else if (this.input.wasPressed('map') && this.state === 'playing') this.toggleMap(true);
    else if (this.input.wasPressed('pause')) this.setPaused(this.state === 'playing');
    if (this.input.wasPressed('mute') && this.state !== 'loading') this.ui.setMuted(this.audio.toggleMute());

    if (this.state === 'paused') return;

    this.time += dt;
    sharedUniforms.uTime.value = this.time;
    this.world.update(this.time, dt);
    if (this.state === 'playing' && !this.transitioning && !this.fullMap?.open && this.input.wasPressed('ride')) this.toggleRide();
    this.player.update(dt);
    this.updateRide(dt);
    this.ranch?.update(dt);
    this.current?.update(this.time, dt);
    // Plants under the player's feet get flattened (see TrampleField).
    const pp = this.player.root.position;
    if (!this.inside && this.player.grounded && pp.y < 0.05) this.trample.stamp(pp.x, pp.z, this.riding ? 0.8 : 0.42, this.time);
    this.trample.update(dt);

    if (this.state === 'playing' && !this.fullMap?.open) this.updateInteraction();

    this.cameraRig.update(this.viewFocus(), this.player.yaw, this.player.wish, dt);
    this.updateFollowers();
    this.updateMap();
  }

  // ---- Riding -----------------------------------------------------------------

  private quests = new QuestLog();
  /** The horse the player is sitting on, or null. */
  private riding: Horse | null = null;
  private hoofTimer = 0;
  private focus = new THREE.Vector3();
  private riderHips = 0.9;

  /** What the camera follows: the player, raised to the saddle while riding. */
  private viewFocus(): THREE.Vector3 {
    this.focus.copy(this.player.root.position);
    if (this.riding) this.focus.y += this.player.ride?.seat ?? 0;
    return this.focus;
  }

  private toggleRide(): void {
    if (this.riding) {
      this.dismount();
      return;
    }
    const p = this.player.root.position;
    const horse = this.ranch?.mountableNear(p.x, p.z);
    if (horse) this.mount(horse);
  }

  private mount(horse: Horse): void {
    if (this.riding || this.inside) return;
    this.endConversation();
    this.ui.hideDialog();
    const seatX = horse.x + Math.sin(horse.yaw) * horse.seatOffset;
    const seatZ = horse.z + Math.cos(horse.yaw) * horse.seatOffset;
    this.player.teleport(seatX, 0, seatZ, horse.yaw);
    this.player.ride = {
      walkSpeed: horse.walkSpeed * 1.15,
      runSpeed: Math.min(horse.gallopSpeed * 1.1, 9.5),
      radius: 0.7,
      seat: horse.backHeight + 0.06 - this.riderHips,
    };
    this.riding = horse;
    horse.ride(seatX, seatZ, horse.yaw, 0, 0);
    this.audio.chime('open');
    this.ui.showDialog('Riding', 'Hold Shift to gallop. Press R to hop off.', 3.5, '');
  }

  private dismount(): void {
    const horse = this.riding;
    if (!horse) return;
    this.riding = null;
    this.player.ride = null;
    // Step off on the horse's left side (or right, if that's blocked).
    const p = this.player.root.position;
    const left = { x: p.x + Math.cos(horse.yaw) * 1.3, z: p.z - Math.sin(horse.yaw) * 1.3 };
    const right = { x: p.x - Math.cos(horse.yaw) * 1.3, z: p.z + Math.sin(horse.yaw) * 1.3 };
    const spot = this.world.collision.overlaps(left.x, left.z, 0.4) ? right : left;
    this.player.teleport(spot.x, this.world.collision.groundHeight(spot.x, spot.z), spot.z, this.player.yaw);
    horse.stay();
  }

  private updateRide(dt: number): void {
    const horse = this.riding;
    if (!horse) return;
    const p = this.player.root.position;
    horse.ride(p.x, p.z, this.player.yaw, this.player.speed, dt);
    // Hoofbeats: one sound per stride, faster at the gallop.
    if (this.player.speed > 0.4) {
      this.hoofTimer -= dt;
      if (this.hoofTimer <= 0) {
        const galloping = horse.state === 'gallop';
        this.hoofTimer = galloping ? 0.31 : 0.55;
        this.bus.emit('footstep', { surface: this.world.surfaceAt(p.x, p.z), running: galloping });
      }
    }
  }

  // ---- Minimap + full map ----------------------------------------------------

  private minimap: Minimap | null = null;
  private fullMap: FullMap | null = null;
  private pose: MapPose = { x: 0, z: 0, faceX: 0, faceZ: 1, lookX: 0, lookZ: 1 };

  private updateMap(): void {
    if (!this.minimap || this.inside) return;
    const p = this.player.root.position;
    const look = this.cameraRig.camera.getWorldDirection(this.tmp);
    const pose = this.pose;
    pose.x = p.x;
    pose.z = p.z;
    pose.faceX = Math.sin(this.player.yaw);
    pose.faceZ = Math.cos(this.player.yaw);
    pose.lookX = look.x;
    pose.lookZ = look.z;
    const marker = this.quests.active?.marker ?? null;
    this.minimap.setMarker(marker);
    this.fullMap?.setMarker(marker);
    this.minimap.update(pose, performance.now());
    this.fullMap?.update(pose);
  }

  /** Opens / closes the full island map (the explorer waits while it's open). */
  private toggleMap(open: boolean): void {
    if (!this.fullMap) return;
    if (open) {
      if (this.state !== 'playing' || this.inside || this.transitioning || this.fullMap.open) return;
      this.audio.chime('open');
      this.player.enabled = false;
      this.input.reset();
      this.ui.setPrompt(null);
      this.lastPrompt = null;
      this.updateMap();
      this.fullMap.update(this.pose);
      this.fullMap.show(() => this.toggleMap(false));
    } else if (this.fullMap.open) {
      this.fullMap.hide();
      this.input.reset();
      this.player.enabled = this.state === 'playing' && !this.transitioning;
    }
  }

  private updateInteraction(): void {
    if (this.transitioning) return; // no prompts or E presses during door cutscenes
    const p = this.player.root.position;
    if (this.interactions.update(p.x, p.z) && this.interactions.active) this.audio.chime('prompt');

    const prompt = this.ui.dialogOpen ? null : this.interactions.promptText();
    if (prompt !== this.lastPrompt) {
      this.ui.setPrompt(prompt);
      this.lastPrompt = prompt;
    }

    if (this.input.wasPressed('interact')) {
      if (this.convo) {
        this.convo.page++;
        if (this.convo.page >= this.convo.lines.length) this.endConversation();
        else this.showConversationPage();
      } else if (this.ui.dialogOpen) {
        this.ui.hideDialog();
      } else if (this.interactions.active) {
        this.ui.setPrompt(null);
        this.lastPrompt = null;
        this.interactions.interact();
      }
    }
    // Walking away closes the dialog.
    if (this.ui.dialogOpen && !this.interactions.active) {
      this.ui.hideDialog();
      this.endConversation();
    }
  }

  // ---- Conversations (multi-page dialog, E to continue) ----------------------

  private convo: { speaker: string; lines: string[]; page: number; onEnd: () => void } | null = null;

  private startConversation(speaker: string, lines: string[], onEnd: () => void): void {
    this.endConversation();
    this.convo = { speaker, lines, page: 0, onEnd };
    this.showConversationPage();
    this.audio.chime('open');
  }

  private showConversationPage(): void {
    const c = this.convo!;
    const last = c.page === c.lines.length - 1;
    this.ui.showDialog(c.speaker, c.lines[c.page], null, last ? 'E ✕' : 'E ▸');
  }

  private endConversation(): void {
    if (!this.convo) return;
    const { onEnd } = this.convo;
    this.convo = null;
    this.ui.hideDialog();
    onEnd();
  }

  /** Things that track the camera / player every frame. */
  private updateFollowers(): void {
    this.lighting.follow(this.cameraRig.groundAhead(8, this.tmp));
    const p = this.player.root.position;
    sharedUniforms.uCutFocus.value.set(p.x, p.y + 1.0 + (this.riding ? (this.player.ride?.seat ?? 0) : 0), p.z);
  }

  private tmp = new THREE.Vector3();
  private ranch: Ranch | null = null;
  private heroTrees: HeroTrees | null = null;
  private planes: AirfieldPlanes | null = null;
  private interiors = new Map<string, Interior>();
  /** The interior the player is in (null = outside on the island). */
  private current: Interior | null = null;
  private get inside(): boolean {
    return this.current !== null;
  }
  private transitioning = false;

  /**
   * Entering: the player walks up to the door (camera behind), the screen fades
   * to a title card, which turns into a loading screen on the first visit,
   * then the player walks a few steps into the hall.
   */
  private async enterInterior(museum: Interior): Promise<void> {
    if (this.inside || this.transitioning) return;
    if (this.riding) this.dismount();
    const b = this.world.buildings.find((x) => x.id === museum.id)!;
    const inward = { x: Math.sin(b.facing), z: Math.cos(b.facing) };
    const id = this.beginCutscene();
    void museum.load();

    this.cameraRig.swingTo(b.facing);
    await this.player.walkTo([b.entrance]);
    if (id !== this.cutscene) return;
    const intoDoor = this.player.walkTo([{ x: b.entrance.x + inward.x * 0.3, z: b.entrance.z + inward.z * 0.3 }]);
    await this.ui.fadeOut(museum.title, 'Welcome to the');
    await intoDoor;
    if (id !== this.cutscene) return;

    this.setInteriorVisible(museum);
    // Camera in front, looking back at the door: she walks in toward it (a tracking shot).
    this.placePlayer(museum.doorway.x, museum.doorway.z, museum.spawn.yaw, museum.spawn.yaw + Math.PI);
    await this.waitForInterior(museum);
    if (id !== this.cutscene) return;

    const walkIn = this.player.walkTo([museum.spawn]);
    await this.ui.fadeIn();
    await walkIn;
    if (id !== this.cutscene) return;
    this.cameraRig.swingTo(museum.spawn.yaw); // round behind her as control returns
    this.endCutscene();
  }

  /** Keeps the loading card up (with progress and tips) until every exhibit has arrived. */
  private async waitForInterior(museum: Interior): Promise<void> {
    let tip = Math.floor(Math.random() * museum.loadingTips.length);
    let tipTimer = 0;
    while (!museum.loaded) {
      const { done, total } = museum.progress;
      this.ui.setFadeProgress(total ? done / total : 0, `${museum.loadingStatus} ${done} of ${total || '?'}`, museum.loadingTips[tip]);
      await new Promise((r) => setTimeout(r, 150));
      if ((tipTimer += 150) > 3500) {
        tipTimer = 0;
        tip = (tip + 1) % museum.loadingTips.length;
      }
    }
    if (museum.progress.total) this.ui.setFadeProgress(1, 'Ready!', museum.loadingTips[tip]);
  }

  /** Leaving: walk to the door, fade, step out onto the porch. */
  private async leaveInterior(instant = false): Promise<void> {
    const museum = this.current;
    if (!museum || (this.transitioning && !instant)) return;
    const b = this.world.buildings.find((x) => x.id === museum.id)!;
    const outward = { x: -Math.sin(b.facing), z: -Math.cos(b.facing) };
    if (instant) {
      this.setInteriorVisible(null);
      return;
    }
    const id = this.beginCutscene();
    await this.player.walkTo([museum.doorway]);
    if (id !== this.cutscene) return;
    const intoDoor = this.player.walkTo([{ x: museum.doorway.x, z: museum.doorway.z + 0.15 }]);
    await this.ui.fadeOut('Discovery Island', 'Back out to');
    await intoDoor;
    if (id !== this.cutscene) return;

    this.setInteriorVisible(null);
    // Camera out front, facing the building, as she steps out toward it.
    this.placePlayer(b.entrance.x - outward.x * 0.5, b.entrance.z - outward.z * 0.5, b.facing + Math.PI, b.facing);
    const stepOut = this.player.walkTo([{ x: b.entrance.x + outward.x * 0.9, z: b.entrance.z + outward.z * 0.9 }]);
    await this.ui.fadeIn();
    await stepOut;
    if (id === this.cutscene) this.endCutscene();
  }

  /** Incremented per cutscene; a restart bumps it so a running sequence stops. */
  private cutscene = 0;

  private beginCutscene(): number {
    this.transitioning = true;
    this.player.enabled = false;
    this.endConversation();
    this.ui.setPrompt(null);
    this.lastPrompt = null;
    this.cameraRig.autoAvoid = false;
    return ++this.cutscene;
  }

  private endCutscene(): void {
    this.cameraRig.autoAvoid = true;
    this.player.enabled = this.state === 'playing' || this.state === 'paused';
    this.transitioning = false;
  }
  private setInteriorVisible(interior: Interior | null): void {
    this.current = interior;
    const inside = interior !== null;
    this.minimap?.setVisible(!inside && this.state !== 'title');
    for (const i of this.interiors.values()) i.root.visible = i === interior;
    // Hide the island while indoors: nothing to draw out there, and no stray shadows.
    this.world.root.visible = !inside;
    // The hall is big: push the fog back indoors so the far wall stays crisp.
    const fog = this.scene.fog as THREE.Fog;
    fog.near = inside ? 90 : CONFIG.render.fogNear;
    fog.far = inside ? 240 : CONFIG.render.fogFar;
    if (this.ranch) this.ranch.root.visible = !inside;
    if (this.heroTrees) this.heroTrees.root.visible = !inside;
    if (this.planes) this.planes.root.visible = !inside;
  }

  private placePlayer(x: number, z: number, yaw: number, cameraYaw = yaw): void {
    this.player.teleport(x, this.world.collision.groundHeight(x, z), z, yaw);
    this.cameraRig.snapTo(this.player.root.position, cameraYaw);
    this.updateFollowers();
  }
  private trample = new TrampleField();

  private onResize = (): void => {
    this.pixel.resize();
    this.cameraRig.resize();
    this.minimap?.resize();
  };

  private viewObserver: IntersectionObserver;
  private inView = true;

  /** Hidden → pause the game and silence all audio; visible again → sound comes back. */
  private setVisible(inView: boolean): void {
    this.inView = inView;
    if (inView && !document.hidden) {
      this.audio.resume();
      return;
    }
    if (this.state === 'playing') this.setPaused(true);
    this.audio.suspend();
  }

  private onVisibility = (): void => this.setVisible(this.inView);

  private onPageHide = (): void => this.audio.suspend();
}

/** Yield so the loading screen can paint (timer-based: rAF stalls in background tabs). */
function nextFrame(): Promise<void> {
  return new Promise((r) => setTimeout(r, 30));
}
