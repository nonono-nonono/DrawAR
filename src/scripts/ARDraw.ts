import * as Three from "three"
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";

// How many dots a stroke can contain
const MAX_DOTS = 5000;
// How far away from the screen (in metres) to draw
const DRAW_DIST = 0.2;
// The smallest distance a dot can be drawn from another dot (in metres)
const MIN_DOT_STEP = 0.005;
// Controls how thick the lines are (metres)
const LINE_WIDTH = 0.01;

// Custom type for storing a stroke
type Stroke = {
    line: Line2,
    dots: Float32Array,
    count: number
}

// Custom type of ARDrawingSessions
type ARDrawingSession = {
    scene: Three.Scene<Three.Object3DEventMap>,
    renderer: Three.WebGLRenderer,
    strokes: Stroke[],
    controller: Three.XRTargetRaySpace,

    onSelect: () => void,
    onDeselect: () => void,
    removeOnFrame: () => void,
}

let currentSession: ARDrawingSession | null = null;

export function Undo(): void {
    if (!currentSession) return;
    
    const s = currentSession.strokes.pop();
    if (s) destroyStroke(currentSession.scene, s);
}

export function StopARDrawingSession(): void {
    if (!currentSession) return;

    const {strokes, controller, scene, onSelect, onDeselect, removeOnFrame} = currentSession;

    removeOnFrame();
    controller.removeEventListener("selectstart", onSelect)
    controller.removeEventListener("selectend", onDeselect)
    scene.remove(controller);

    for (const stroke of strokes) destroyStroke(scene, stroke);
    strokes.length = 0;

    currentSession = null;
}

export function SetupARDrawingSession(scene: Three.Scene<Three.Object3DEventMap>, renderer: Three.WebGLRenderer, onFrame: (cb: (time: number, frame: XRFrame) => void) => () => void): void {
    if (currentSession) return;

    // getController returns an Object3D that is just a point somewhere in the scene with position, rotation, etc.
    // Three.js writes where a person touched on their screen to its position and rotation every frame.
    const controller = renderer.xr.getController(0);
    scene.add(controller);

    controller.addEventListener("selectstart", onSelect);
    controller.addEventListener("selectend", onDeselect);

    // Storing all my strokes to allow for undoing them.
    const strokes : Stroke[] = []
    // Tracks the current stroke being drawn.
    let currentStroke : Stroke | null = null
    // Stores positions for the next dot in strokes, changes every frame through the controller.
    const point = new Three.Vector3();

    let pressing = false;

    // Sets up a stroke
    function startStroke() : void {
        // Array to store xyz positions for the maximum of number of dots.
        const dotPositions = new Float32Array(MAX_DOTS * 3);
        
        // Create geometry for lines with placeholder data.
        const geometry = new LineGeometry();
        geometry.setPositions([0, 0, 0, 0, 0, 0]);
        
        // Create a material to control the line's color and thickness
        const material = new LineMaterial({
            color: 0x000000,
            linewidth: LINE_WIDTH,
            worldUnits: true
        });
        
        // Creates a line using all the vertices and a material
        const line = new Line2(geometry, material);

        // lines start out at origin which are most likely outside of the camera's frustum, three.js usually skips objects that are outside this frustum by doing a calculation
        // However, this calculation is only done once at the start so it would cull forever. Setting culling to false fixes this.
        line.frustumCulled = false;
        line.visible = false;
        scene.add(line);

        currentStroke = {line : line, dots: dotPositions, count : 0};
        strokes.push(currentStroke);
    }

    // Keeps drawing more dots for the current stroke
    function drawDot(stroke: Stroke) : void {

        // Do not continue if the stroke got deleted
        if (!strokes.includes(stroke)) {
            currentStroke = null;
            return;
        }

        // Do not continue if the stroke already has maximum dots
        if (stroke.count >= MAX_DOTS) return;
        
        // Makes sure controller world matrix is updated
        controller.updateMatrixWorld(true);

        // Computes DRAW_DIST metres in front of where a person tapped on the screen. World matrix is just the controller's position and rotation relative to the world in a 4x4 matrix.
        point.set(0, 0, -DRAW_DIST).applyMatrix4(controller.matrixWorld);

        // Checks if the previous dot drawn is too close.
        if (stroke.count > 0) {
            const i = (stroke.count - 1) * 3;
            const dx = point.x - stroke.dots[i];
            const dy = point.y - stroke.dots[i + 1];
            const dz = point.z - stroke.dots[i + 2];

            // Pythagoras theorem to check shortest distance from current drawing point to previous drawn dot.
            if (dx * dx + dy * dy + dz * dz < MIN_DOT_STEP * MIN_DOT_STEP) return;
        }

        // Calculating new index for new dot info
        const j = stroke.count * 3;
        stroke.dots[j] = point.x;
        stroke.dots[j + 1] = point.y;
        stroke.dots[j + 2] = point.z;
        stroke.count++

        // Checks if there is at least 2 dots (to draw a line between them), removes the old line geometry and creates a new line using new geometry calculated earlier (the new dot)
        if (stroke.count >= 2) {
            const oldLine = stroke.line.geometry;
            const newLine = new LineGeometry();
            newLine.setPositions(stroke.dots.subarray(0, stroke.count * 3));
            stroke.line.geometry = newLine;
            oldLine.dispose();
            stroke.line.visible = true;
        }
    }

    function onSelect() : void {
        pressing = true
    }

    function onDeselect() : void {
        pressing = false;
        currentStroke = null;
    }

    const removeOnFrame = onFrame(() => {
        if (!pressing) return;
        if (!currentStroke) startStroke();
        if (currentStroke) drawDot(currentStroke);
    });

    currentSession = {
        scene: scene,
        renderer: renderer,
        strokes: strokes,
        controller: controller,

        removeOnFrame: removeOnFrame,
        onSelect: onSelect,
        onDeselect: onDeselect
    }
}

function destroyStroke(scene: Three.Scene<Three.Object3DEventMap>, stroke: Stroke): void {
    scene.remove(stroke.line);
    stroke.line.geometry.dispose();
    stroke.line.material.dispose();
}