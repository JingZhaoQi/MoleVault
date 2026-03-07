import { Layout } from "@/components/layout/Layout";
import { useAppStore } from "@/stores/appStore";
import { StatusPage } from "@/pages/StatusPage";
import { AnalyzePage } from "@/pages/AnalyzePage";
import { CleanPage } from "@/pages/CleanPage";
import { UninstallPage } from "@/pages/UninstallPage";
import { OptimizePage } from "@/pages/OptimizePage";
import { PurgePage } from "@/pages/PurgePage";
import { InstallerPage } from "@/pages/InstallerPage";

const pages = {
  status: StatusPage,
  analyze: AnalyzePage,
  clean: CleanPage,
  uninstall: UninstallPage,
  optimize: OptimizePage,
  purge: PurgePage,
  installer: InstallerPage,
} as const;

function App() {
  const currentPage = useAppStore((s) => s.currentPage);
  const PageComponent = pages[currentPage];

  return (
    <Layout>
      <PageComponent />
    </Layout>
  );
}

export default App;
