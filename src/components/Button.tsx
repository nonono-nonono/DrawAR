import "../styles/Button.css"

type ButtonProps = {
    children: React.ReactNode
    onClick?: React.MouseEventHandler<HTMLButtonElement>
}

function Button({children, onClick} : ButtonProps) {
  return (
    <button onClick = {onClick}>{children}</button>
  )
}

export default Button