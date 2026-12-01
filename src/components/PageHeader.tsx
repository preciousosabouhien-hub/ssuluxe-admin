import {Download} from "lucide-react";
import {useDashboard} from "../context/DashboardContext";
export default function PageHeader(){const {activePage,showNotice}=useDashboard();
return 
<div className="page-heading">
    <div className="eyebrow">
    <span className="live-dot"/> LIVE OVERVIEW</div><div className="heading-actions">
        </div>
        </div>}
