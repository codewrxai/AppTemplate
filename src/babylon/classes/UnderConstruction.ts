import { Camera, Color4, ParticleSystem, RawTexture, Scene, Texture, TransformNode, Vector3 } from "@babylonjs/core";
import { SceneController, SceneManager } from "@babylonjs-toolkit/next/scenemanager";
import GameManager from "../globals";

/** Posted by the overlay's Ping button; answered with `demo:pong`. */
const DEMO_PING_MESSAGE = "demo:ping";
/** The answer to `demo:ping`. Data: `{ pong: true }`. */
const DEMO_PONG_MESSAGE = "demo:pong";
/** Posted by the overlay to pause or resume the game. Data: `{ paused: boolean }`. */
const GAME_PAUSE_MESSAGE = "game:pause";

/** The dust: the most motes alive at once, and how many appear each second. */
const DUST_MAXIMUM_MOTES = 60;
const DUST_MOTES_PER_SECOND = 5;
/** How long a mote lives, in seconds. */
const DUST_LIFETIME_MINIMUM = 9;
const DUST_LIFETIME_MAXIMUM = 15;
/** A mote's size, in meters. */
const DUST_SIZE_MINIMUM = 0.008;
const DUST_SIZE_MAXIMUM = 0.022;
/** The sunlit air the motes drift in: how far its centre is in front of the camera, its height, and half its size, in meters. */
const DUST_AIR_DISTANCE = 2.75;
const DUST_AIR_HEIGHT = 1.1;
const DUST_AIR_HALF_SIZE = new Vector3(1.8, 0.85, 1.4);
/** The slowest and fastest drift along each axis, in meters per second: up, with a little sideways wander. */
const DUST_DRIFT_MINIMUM = new Vector3(-0.015, 0.01, -0.01);
const DUST_DRIFT_MAXIMUM = new Vector3(0.02, 0.035, 0.01);
/** The dust's colour: warm sunlight, brighter than white so it glints. A mote fades in, is fully visible for the middle third of its life, and fades out. */
const DUST_COLOR = new Color4(2.5, 2.3, 2, 0.75);
const DUST_CLEAR_COLOR = new Color4(DUST_COLOR.r, DUST_COLOR.g, DUST_COLOR.b, 0);
const DUST_FADE_IN_END = 1 / 3;
const DUST_FADE_OUT_START = 2 / 3;
/** Frames per second the particle system counts in: one step of this size makes its times seconds. */
const DUST_STEPS_PER_SECOND = 60;
/** Width and height of the mote's picture, in pixels. */
const DUST_TEXTURE_SIZE = 32;
/** The visitor's "reduce motion" setting, and the share of its speed the dust keeps then. */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const DUST_REDUCED_MOTION_SPEED_FACTOR = 0.35;
/** RGBA: values per pixel, and the largest value of one. */
const CHANNELS_PER_PIXEL = 4;
const CHANNEL_MAXIMUM = 255;

/** The data of the overlay's `game:pause` message. */
type PauseRequest = { paused?: boolean } | null;

/**
 * The starter scene: a half-finished building site with an "Under Construction" sign, the stand-in a project replaces
 * with its own game. The exported scene brings its own camera and lights; this game mode lets dust drift through the
 * sunlight, stops it on the overlay's `game:pause` and answers its `demo:ping`.
 */
export class UnderConstruction extends SceneController {
    /** The drifting dust; null before `createScene`. */
    private dust: ParticleSystem | null = null;
    /** The dust's step per frame while it moves. */
    private dustStep: number = 1 / DUST_STEPS_PER_SECOND;
    /** Answers the overlay's `demo:ping`. */
    private readonly pingHandler = (): void => {
        GameManager.EventBus.PostMessage(DEMO_PONG_MESSAGE, { pong: true });
    };
    /** Stops or continues the dust when the overlay asks. */
    private readonly pauseHandler = (request: PauseRequest): void => {
        if (this.dust != null) this.dust.updateSpeed = request?.paused === true ? 0 : this.dustStep;
    };

    /**
     * Creates the game mode on the viewer's game mode container.
     * @param transform The container the game mode lives on.
     * @param scene The viewer's scene.
     * @param properties Host-given properties.
     * @param alias The registered name.
     */
    constructor(transform: TransformNode, scene: Scene, properties: any = {}, alias: string = "UnderConstruction") {
        super(transform, scene, properties, alias);
    }

    /** Adds the dust to the loaded scene and starts listening to the overlay, before the splash lifts. */
    protected async createScene(): Promise<void> {
        if (this.scene.isDisposed) return; // Note: Strict mode safety
        // Leaving /play disposes the scene without calling destroy
        this.scene.onDisposeObservable.addOnce(() => this.stopListening());
        this.addDust();
        GameManager.EventBus.OnMessage(DEMO_PING_MESSAGE, this.pingHandler);
        GameManager.EventBus.OnMessage(GAME_PAUSE_MESSAGE, this.pauseHandler);
    }

    /** Stops listening to the overlay and removes the dust. */
    protected destroy(): void {
        this.stopListening();
        this.dust?.dispose();
        this.dust = null;
    }

    /** Stops listening to the overlay. */
    private stopListening(): void {
        GameManager.EventBus.RemoveHandler(DEMO_PING_MESSAGE, this.pingHandler);
        GameManager.EventBus.RemoveHandler(GAME_PAUSE_MESSAGE, this.pauseHandler);
    }

    /** Fills the air in front of the camera with slowly rising motes; the air is already full when the splash lifts. */
    private addDust(): void {
        const camera: Camera | null = SceneManager.GetActiveCamera(this.scene) ?? this.scene.activeCamera;
        if (camera == null) {
            console.warn("UnderConstruction: the scene has no camera, so there is no dust.");
            return;
        }
        const isReducedMotion: boolean = window.matchMedia(REDUCED_MOTION_QUERY).matches;
        this.dustStep = (isReducedMotion ? DUST_REDUCED_MOTION_SPEED_FACTOR : 1) / DUST_STEPS_PER_SECOND;
        const airCenter: Vector3 = camera.globalPosition.add(camera.getForwardRay().direction.scale(DUST_AIR_DISTANCE));
        airCenter.y = DUST_AIR_HEIGHT;
        const dust: ParticleSystem = new ParticleSystem("Sunlit Dust", DUST_MAXIMUM_MOTES, this.scene);
        dust.particleTexture = this.createMoteTexture();
        dust.emitter = airCenter;
        dust.createBoxEmitter(DUST_DRIFT_MINIMUM, DUST_DRIFT_MAXIMUM, DUST_AIR_HALF_SIZE.negate(), DUST_AIR_HALF_SIZE);
        dust.minEmitPower = 1; // The drift is the speed itself
        dust.maxEmitPower = 1;
        dust.emitRate = DUST_MOTES_PER_SECOND;
        dust.minLifeTime = DUST_LIFETIME_MINIMUM;
        dust.maxLifeTime = DUST_LIFETIME_MAXIMUM;
        dust.minSize = DUST_SIZE_MINIMUM;
        dust.maxSize = DUST_SIZE_MAXIMUM;
        dust.blendMode = ParticleSystem.BLENDMODE_ADD;
        dust.addColorGradient(0, DUST_CLEAR_COLOR);
        dust.addColorGradient(DUST_FADE_IN_END, DUST_COLOR);
        dust.addColorGradient(DUST_FADE_OUT_START, DUST_COLOR);
        dust.addColorGradient(1, DUST_CLEAR_COLOR);
        dust.updateSpeed = 1 / DUST_STEPS_PER_SECOND;
        dust.preWarmStepOffset = DUST_STEPS_PER_SECOND / 10;
        dust.preWarmCycles = DUST_LIFETIME_MAXIMUM * 10;
        dust.start();
        dust.updateSpeed = this.dustStep;
        this.dust = dust;
    }

    /**
     * Draws the mote: a white dot whose opacity falls softly to its edge.
     * @returns The picture.
     */
    private createMoteTexture(): RawTexture {
        const pixels: Uint8Array = new Uint8Array(DUST_TEXTURE_SIZE * DUST_TEXTURE_SIZE * CHANNELS_PER_PIXEL).fill(CHANNEL_MAXIMUM);
        const radius: number = DUST_TEXTURE_SIZE / 2;
        for (let row = 0; row < DUST_TEXTURE_SIZE; row++) {
            for (let column = 0; column < DUST_TEXTURE_SIZE; column++) {
                const distance: number = Math.hypot(column + 0.5 - radius, row + 0.5 - radius) / radius;
                const strength: number = Math.max(0, 1 - distance);
                pixels[(row * DUST_TEXTURE_SIZE + column) * CHANNELS_PER_PIXEL + 3] = strength * strength * CHANNEL_MAXIMUM;
            }
        }
        return RawTexture.CreateRGBATexture(pixels, DUST_TEXTURE_SIZE, DUST_TEXTURE_SIZE, this.scene, false, false, Texture.BILINEAR_SAMPLINGMODE);
    }
}

SceneManager.RegisterClass("UnderConstruction", UnderConstruction);
