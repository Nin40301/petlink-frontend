import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { PrivateRoute } from "./components/PrivateRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import RecuperarSenha from "./pages/RecuperarSenha";
import RedefinirSenha from "./pages/RedefinirSenha";
import DashboardCliente from "./pages/DashboardCliente";
import DashboardPrestador from "./pages/DashboardPrestador";
import DashboardAdmin from "./pages/DashboardAdmin";
import Pagamento from "./pages/Pagamento";
import ServicoDetalhe from "./pages/ServicoDetalhe";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/login"} component={Login} />
      <Route path={"/recuperar-senha"} component={RecuperarSenha} />
      <Route path={"/redefinir-senha"} component={RedefinirSenha} />
      <Route path={"/dashboard/cliente"}>
        {() => (
          <PrivateRoute requiredType="cliente">
            <DashboardCliente />
          </PrivateRoute>
        )}
      </Route>
      <Route path={"/dashboard/prestador"}>
        {() => (
          <PrivateRoute requiredType="prestador">
            <DashboardPrestador />
          </PrivateRoute>
        )}
      </Route>
      <Route path={"/dashboard/admin"}>
        {() => (
          <PrivateRoute requiredType="admin">
            <DashboardAdmin />
          </PrivateRoute>
        )}
      </Route>
      <Route path={"/pagamento"} component={Pagamento} />
      <Route path={"/servicos/:id"} component={ServicoDetalhe} />
      <Route path={"/servico/:id"} component={ServicoDetalhe} />
      <Route path={"/prestadores"} component={Home} />
      <Route path={"/como-funciona"} component={Home} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
