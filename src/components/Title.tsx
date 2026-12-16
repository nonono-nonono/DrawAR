import "../styles/Title.css"

type TitleProps = {
  icon?: string,
  children: string
}

function Title({icon, children} : TitleProps) {

  return (
    <div id="title-box">
        <h1 id="title">
          {icon && <img id="icon" src={icon}></img>}
          {children}
        </h1>
    </div>
  )
}

export default Title