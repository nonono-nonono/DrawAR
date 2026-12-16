import Button from "./Button.tsx"
import { useEffect, useState } from "react"
import * as ARSession from "../scripts/ARSessionSetup.ts"
import * as DrawAR from "../scripts/ARDraw.ts"

type ARButtonProps = {
    overlayRootId: string
}

export default function ARButton({overlayRootId} : ARButtonProps) {
    const [isAR, setIsAR] = useState(false);

    useEffect(() => {
        return ARSession.OnSessionChange(setIsAR);
    }, []);

    return (
        <Button onClick={() => {
            const overlayRoot: HTMLElement | null = document.getElementById(overlayRootId);

            if (!isAR) {
                ARSession.StartARSession(overlayRoot ?? undefined);
                DrawAR.SetupARDrawingSession(ARSession.scene, ARSession.renderer, ARSession.OnFrame);
            } else {
                ARSession.StopARSession();
                DrawAR.StopARDrawingSession();
            }

        }}><h1>{isAR ? "Stop AR" : "Start AR"}</h1></Button>
    );
}