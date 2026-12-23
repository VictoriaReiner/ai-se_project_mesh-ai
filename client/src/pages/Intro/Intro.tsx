import { useNavigate } from "react-router-dom";
import chatIcon from "../../assets/icon-chat.png";
import documentsIcon from "../../assets/icon-documents.png";
import folderIcon from "../../assets/icon-folder.png";
import logoMark from "../../assets/logo-mark.png";
import "./Intro.css";

const features = [
  {
    icon: documentsIcon,
    text: "Bring all your documents into one secure AI workspace",
  },
  {
    icon: folderIcon,
    text: "Organize and manage the documents that power your AI",
  },
  {
    icon: chatIcon,
    text: "Your knowledge base, accessible through a simple chat interface",
  },
];

export default function Intro() {
  const navigate = useNavigate();

  return (
    <main className="intro">
      <h1 className="intro__title">
        Welcome to Mesh AI
        <img src={logoMark} alt="" className="intro__logo-mark" />
      </h1>

      <ul className="intro__cards">
        {features.map((feature) => (
          <li key={feature.text} className="intro__card">
            <img src={feature.icon} alt="" className="intro__card-icon" />
            <p className="intro__card-text">{feature.text}</p>
          </li>
        ))}
      </ul>

      <p className="intro__subtitle">
        Start by creating your Organization’s Knowledge Base
      </p>

      <button
        type="button"
        className="intro__start-button"
        onClick={() => navigate("/knowledge")}
      >
        Start
      </button>
    </main>
  );
}
