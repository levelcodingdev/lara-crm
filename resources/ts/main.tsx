import ReactDOM from "react-dom/client";
import App from './App';
import { BrowserRouter, Route, Routes } from 'react-router';
import MainLayout from "./layouts/MainLayout";
import Projects from "./pages/Projects/Projects";
import ProjectDetail from "./pages/Projects/ProjectDetail";
import Login from './pages/Auth/Login';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  createHttpLink,
  useApolloClient
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { Toaster } from 'react-hot-toast';
import ProtectedPage from './pages/ProtectedPage';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import EpicDetail from "./pages/Epics/EpicDetail";
import TaskDetail from "./pages/Tasks/TaskDetail";
import SprintDetail from "./pages/Sprints/SprintDetail";

const httpLink = createHttpLink({
  uri: '/graphql',
});

const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
    },
  };
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

const AppInitializer: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const fetchCurrentUser = useAuthStore(state => state.fetchCurrentUser);
  const loading = useAuthStore(state => state.loading);
  const client = useApolloClient();
  useEffect(() => {
    if (localStorage.getItem('token')) {
      fetchCurrentUser(client);
    }
  }, [fetchCurrentUser, client]);
  return <>{children}</>;
};

const root = document.getElementById("root");

if (root) {
    ReactDOM.createRoot(root).render(
        <ApolloProvider client={client}>
            <AppInitializer>
                <BrowserRouter>
                    <Toaster position="top-right" />
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/" element={<MainLayout />}>
                            <Route path="/" element={
                                <App />
                            } />
                            <Route path="/projects" element={
                                <Projects />
                            } />
                            <Route path="/project/:id" element={
                                <ProjectDetail />
                            } />
                            <Route path="/epics/:id" element={
                                <EpicDetail />
                            } />
                            <Route path="/tasks/:id" element={
                                <TaskDetail />
                            } />
                            <Route path="/sprints/:id" element={
                                <SprintDetail />
                            } />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </AppInitializer>
        </ApolloProvider>
    );
}