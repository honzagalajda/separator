import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ModalProvider } from "@/components/modals/provider";
import { ResultList } from "@/components/result-list";
import { SeparateForm } from "@/components/separate-form";

export const App = () => (
  <>
    <div className="flex min-h-svh flex-col gap-10 px-4">
      <Header />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-12">
        <SeparateForm />
        <ResultList />
      </main>
      <Footer />
    </div>
    <ModalProvider />
  </>
);
