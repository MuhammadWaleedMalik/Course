import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Layout/Header/Header';
import Footer from './components/Layout/Footer/Footer';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Stairs from './components/Stairs/Stairs';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';
import Courses from './views/Courses/Courses';

// Lazy load heavy components
const Home = lazy(() => import('./views/home/Home'));
const FAQs = lazy(() => import('./views/FAQs/Faqs'));
const Terms = lazy(() => import('./views/Terms/Terms'));
const Privacy = lazy(() => import('./views/Privacy/Privacy'));
const CookiePolicy = lazy(() => import('./views/Cookies/Cookies'));
const Blog = lazy(() => import('./views/Blog/Blog'));
const BlogPost = lazy(() => import('./views/Blog/BlogPage/BlogPost'));
const AlumniPage = lazy(() => import('./views/Alumini/Alumini'));
const AlumniPost = lazy(() => import('./views/Alumini/AluminPage/AluminiPost'));
const Signup = lazy(() => import('./views/Signup/Signup'));
const Login = lazy(() => import('./views/Login/Login'));
const Aboutus = lazy(() => import('./views/Aboutus/Aboutus'));
const Roadmap = lazy(() => import('./views/Roadmap/Roadmap'));
const Pricing = lazy(() => import('./views/Pricing/Pricing'));
const StudentDashboard = lazy(() => import('./views/StudentDashboard/StudentDashboard'));
const VideoUploadPage = lazy(() => import('./views/StudentDashboard/UploadVideo/VideoUploadPage'));
const BackendCourse = lazy(() => import('./views/StudentDashboard/BackendCourse/BackendCourse'));
const FrontendCourse = lazy(() => import('./views/StudentDashboard/FrontendCourse/FrontendCourse'));
const AssignmentUploadPage = lazy(() => import('./views/StudentDashboard/UploadAssignment/AssignmentUploadPage'));
const Contact = lazy(() => import('./views/Contact/Contact'));
const AdminDashboard = lazy(() => import('./views/AdminDashboard/AdminDashboard'));
const Collaborators = lazy(() => import('./views/Collaborators/Collaborators'));

// Define TypeScript interface for LocomotiveScroll
const useLocomotiveScroll = () => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const locomotiveScroll = useRef<InstanceType<typeof import('locomotive-scroll').default> | null>(null);

  useEffect(() => {
    let active = true;
    if (scrollRef.current) {
      import('locomotive-scroll').then(({ default: LocomotiveScroll }) => {
        if (!active) return;
        locomotiveScroll.current = new LocomotiveScroll({ lenisOptions: { lerp: 0.1 } });
        locomotiveScroll.current.resize();
      }).catch(() => {});
    }
    return () => {
      active = false;
      if (locomotiveScroll.current) {
        locomotiveScroll.current.destroy();
        locomotiveScroll.current = null;
      }
    };
  }, [location.pathname]);

  return scrollRef;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

const AppContent: React.FC = () => {
  const scrollRef = useLocomotiveScroll();
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  // Preload critical assets only
  useEffect(() => {
    const preloadCriticalAssets = async () => {
      // Only preload absolutely essential assets
      const criticalAssets: string[] = [
        // Add only the most critical assets here (logo, essential images)
      ];
      
      try {
        await Promise.all(
          criticalAssets.map((src, index) => {
            return new Promise((resolve, reject) => {
              if (src.endsWith('.mp4')) {
                const video = document.createElement('video');
                video.src = src;
                video.onloadeddata = () => {
                  setProgress(((index + 1) / criticalAssets.length) * 100);
                  resolve(true);
                };
                video.onerror = reject;
              } else {
                const img = new Image();
                img.src = src;
                img.onload = () => {
                  setProgress(((index + 1) / criticalAssets.length) * 100);
                  resolve(true);
                };
                img.onerror = reject;
              }
            });
          })
        );
      } catch (error) {
        console.error("Error preloading assets:", error);
      } finally {
        setIsLoading(false);
      }
    };

    // Set a timeout to ensure we don't get stuck in loading state
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    preloadCriticalAssets();

    return () => clearTimeout(timeout);
  }, []);

  if (isLoading) {
    return <LoadingSpinner progress={progress} />;
  }

  return (
    <div className="min-h-screen flex flex-col" data-scroll-container ref={scrollRef}>
      <Header />
      <main className="flex-1">
        <Stairs>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/home" element={<Home />} />
              <Route path="/about" element={<Aboutus />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/studentdashboard" element={<StudentDashboard />} />
              <Route path="/backend-by-waleed" element={<BackendCourse />} />
              <Route path="/frontend-by-ali" element={<FrontendCourse />} />
              <Route path="/assignment-upload" element={<AssignmentUploadPage />} />
              <Route path="/admindashboard" element={<AdminDashboard />} />
              <Route path="/uploadvideo" element={<VideoUploadPage />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:id" element={<BlogPost />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/contactus" element={<Contact />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/login" element={<Login />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/cookie" element={<CookiePolicy />} />
              <Route path="/faqs" element={<FAQs />} />
              <Route path="/collaborators" element={<Collaborators />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/alumni/:id" element={<AlumniPost />} />
              <Route path="/courses" element={<Courses />} />
             
             
            </Routes>
          </Suspense>
        </Stairs>
      </main>
      <Footer />
    </div>
  );
};

export default App;
