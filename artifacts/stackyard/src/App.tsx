import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import NotFound from "@/pages/not-found";
import { AppLayout } from "@/components/layout/AppLayout";

import Home from "@/pages/Home";
import Marketplace from "@/pages/Marketplace";
import ProductDetail from "@/pages/ProductDetail";
import Brain from "@/pages/Brain";
import NodeDetail from "@/pages/NodeDetail";
import Learn from "@/pages/Learn";
import LearningModule from "@/pages/LearningModule";
import Scout from "@/pages/Scout";
import Settings from "@/pages/Settings";
import MyStack from "@/pages/MyStack";
import Bundles from "@/pages/Bundles";
import Demos from "@/pages/Demos";

const queryClient = new QueryClient();

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.32, 0.72, 0, 1] } },
  exit:    { opacity: 0, y: -4, transition: { duration: 0.15, ease: [0.32, 0.72, 0, 1] } },
};

function AnimatedRoutes() {
  const [location] = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex flex-col h-full"
      >
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/marketplace" component={Marketplace} />
          <Route path="/product/:slug" component={ProductDetail} />
          <Route path="/brain" component={Brain} />
          <Route path="/brain/:nodeId" component={NodeDetail} />
          <Route path="/learn" component={Learn} />
          <Route path="/learn/:toolSlug/:moduleSlug" component={LearningModule} />
          <Route path="/stack" component={MyStack} />
          <Route path="/bundles" component={Bundles} />
          <Route path="/bundles/:id" component={Bundles} />
          <Route path="/demos" component={Demos} />
          <Route path="/scout" component={Scout} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </motion.div>
    </AnimatePresence>
  );
}

function Router() {
  return (
    <AppLayout>
      <AnimatedRoutes />
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
