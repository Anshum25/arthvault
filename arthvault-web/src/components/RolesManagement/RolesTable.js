import NotRecovered from "../NotRecovered/NotRecovered";
import { TickCircle, CloseCircle } from "../CustomComponents/SwiftIcon/Icons";
function RoleAccessIcon(access) {
    if (access) {
        return <TickCircle size={20} color="#67D098" />
    }
    else {
        return <CloseCircle size={20} color="#D74467" />
    }
}

function RolesTable() { return <NotRecovered name="RolesTable" />; }

export default RolesTable;
