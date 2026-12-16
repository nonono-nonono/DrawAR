import Button from "./Button.tsx"
import { useEffect, useState } from "react"
import * as ARSession from "../scripts/ARSessionSetup.ts"
import * as DrawAR from "../scripts/ARDraw.ts"


export default function UndoButton() {
    const [isAR, setIsAR] = useState(false);

    useEffect(() => {
        return ARSession.OnSessionChange(setIsAR);
    }, []);

    if (!isAR) return null;

    return (
        <Button onClick={DrawAR.Undo}><h1>Undo</h1></Button>
    );
}