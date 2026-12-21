import NotRecovered from "../NotRecovered/NotRecovered";
import MFRoutes from "./MFRoutes";

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   MFMenu body (state/ref declarations, effects and JSX lost). Surviving inner functions:

    // [lines missing]
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setMenuPopup(false);
      }
    }
    // [lines missing]
    function NavLinkCallback(menu_item) {
      setMenu(menu_item);
      setMenuPopup(false);
    }
    // [lines missing]
*/
function MFMenu() { return <NotRecovered name="MFMenu" />; }

function MFManagement() {

  return (
    <div className="swift-mf-management swift-content">
      <div className="swift-submenu-wrapper">
        <MFMenu />
      </div>

      <div className="strategy-content">
        <MFRoutes />
      </div>
    </div>
  );
}

export default MFManagement;
