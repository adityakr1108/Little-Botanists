import { Outlet } from "react-router-dom";
import "../styles/botany.css";

export default function Applayout() {
  return <div className="botany-site"><Outlet /></div>;
}
