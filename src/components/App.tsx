import { useEffect } from "react"

import "../styles/App.css"
import Title from "./Title.tsx"
import ARButton from "./ARButton.tsx"
import UndoButton from "./UndoButton.tsx"
import Message from "./Message.tsx"

function App() {
  useEffect(() => {
      const root = document.getElementById("app");
      if (!root) return;

      root.addEventListener("beforexrselect", (e) => {
          const target = e.target as HTMLElement;
          if (target.closest("button, [data-ui]")) e.preventDefault();
      });
  });

  return (
    <div id="app">
      <Title icon="/favicon.png">DrawAR</Title>
      <ARButton overlayRootId="app"></ARButton>
      <UndoButton></UndoButton>
      <Message size="large" showInAR={false}>Welcome to my AR Drawing application!</Message>
      <Message size="medium" showInAR={false}>Simply, press "Start AR" and draw on your screen to start drawing in the 3D space around you!</Message>
      <Message size="small" showInAR={false}>Note: This application is only designed for devices that support AR.</Message>
    </div>
  )
}

export default App
