import * as Three from "three"

// Sets up empty 3D Scene
export const scene = new Three.Scene();

// Sets up camera that will allow viewing of 3D Scene
export const camera = new Three.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);

// Sets up renderer that draws pictures using a scene a camera.
export const renderer = new Three.WebGLRenderer({antialias : true, alpha : true});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);

// Adds a canvas to the DOM for the renderer to draw on.
document.body.appendChild(renderer.domElement);

// Enables rendering in AR (Draws 3D objects as 2D images)
renderer.xr.enabled = true;

const frameCb = new Set<(time: number, frame: XRFrame) => void>();
const sessionCb = new Set<(isActive: boolean) => void>();

// Putting the drawing function in an animation loop draws every frame at about ~60fps
renderer.setAnimationLoop((time: number, frame: XRFrame) => {
    frameCb.forEach((cb) => cb(time, frame));

    // This draws a picture using the created scene and camera.
    renderer.render(scene, camera)
});

let currentSession: XRSession | null = null;

// Allows other scripts to add functions that are called every frame.
export function OnFrame(cb: (time: number, frame: XRFrame) => void): () => void {
    frameCb.add(cb);
    return () => {frameCb.delete(cb)};
}

export function OnSessionChange(cb : (isActive: boolean) => void): () => void {
    sessionCb.add(cb);
    return () => { sessionCb.delete(cb) };
}

function callSessionCb(isActive: boolean): void {
    sessionCb.forEach((cb) => cb(isActive));
}

export function StopARSession() : void {
    if (!currentSession) return;

    currentSession.end();
    currentSession = null;
}

export async function StartARSession(overlayRoot?: HTMLElement): Promise<void> {
    if (currentSession) {
        return;
    }

    if (!navigator.xr) {
        return;
    }

    try {
        let session: XRSession;

        // Creates a live connection to the phone's AR system. Session is just a Javascript object that acts like an API to the phone's AR system for all sorts of tracking data.
        if (overlayRoot) {
            session = await navigator.xr.requestSession("immersive-ar", {
            optionalFeatures: ["dom-overlay"],
            domOverlay: {root: overlayRoot ?? undefined},
            });
        } else {
            session = await navigator.xr.requestSession("immersive-ar", {});
        }

        session.addEventListener("end", () => {
            currentSession = null;

            callSessionCb(false);
        });

        // Some phones don't support local-floor so set it to local instead, the origin is where the phone was when the session started (using local).
        renderer.xr.setReferenceSpaceType("local");
        await renderer.xr.setSession(session);
        currentSession = session;

        callSessionCb(true);
    } catch (err) {
        console.log(err);
    }
}