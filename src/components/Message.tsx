import "../styles/Message.css"
import { useEffect, useState } from "react"
import * as ARSession from "../scripts/ARSessionSetup.ts"

type MessageProps = {
    size: "large" | "medium" | "small",
    children: string,
    showInAR: boolean
}

function Message({size, children, showInAR} : MessageProps) {
    const [isAR, setIsAR] = useState(false);

    useEffect(() => {
        return ARSession.OnSessionChange(setIsAR);
    }, []);

    if (isAR && !showInAR) return;

    if (size == "large") {
        return <h1 className="message">{children}</h1>;
    } else if (size == "medium") {
        return <h2 className="message">{children}</h2>;
    } else {
        return <h3 className="message">{children}</h3>;
    }
}

export default Message