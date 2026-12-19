import useWorkspace from "../hooks/useWorkspace";
import WorkbenchLayout from "../layouts/WorkbenchLayout";

export default function Dashboard() {
    const workspace = useWorkspace();

    return (
        <WorkbenchLayout workspace={workspace} />
    );
}