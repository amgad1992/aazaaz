import React from 'react';
import { AcademyProvider, useAcademy } from './context/AcademyContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LoadingState, StatusAlert } from './components/StateFeedback';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { CoursesPage } from './pages/public/CoursesPage';
import { CourseDetailPage } from './pages/public/CourseDetailPage';
import { TeachersPage } from './pages/public/TeachersPage';
import { QuranPage } from './pages/public/QuranPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage, RegisterPage } from './pages/public/AuthPages';
import { StudentApplyPage, TeacherApplyPage } from './pages/public/ApplicationPages';
import { StudentPortal } from './pages/portals/StudentPortal';
import { TeacherPortal } from './pages/portals/TeacherPortal';
import { AdminPortal } from './pages/portals/AdminPortal';
import { ClassroomPage } from './pages/public/ClassroomPage';

function AcademyShell() {
  const {
    currentRoute,
    state,
    isLoadingData,
    globalError,
    firebaseConfigured,
    firebaseStatusMessage,
  } = useAcademy();

  const renderPage = () => {
    const isPortalRoute =
      currentRoute === 'student-portal' ||
      currentRoute === 'teacher-portal' ||
      currentRoute === 'admin-portal' ||
      currentRoute === 'classroom';

    if (isPortalRoute && !state.auth.authReady && isLoadingData) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-16">
          <LoadingState message="جارٍ تهيئة الاتصال الآمن بالأكاديمية..." />
        </div>
      );
    }

    switch (currentRoute) {
      case 'home':
        return <HomePage />;
      case 'about':
        return <AboutPage />;
      case 'courses':
        return <CoursesPage />;
      case 'course-detail':
        return <CourseDetailPage />;
      case 'teachers':
        return <TeachersPage />;
      case 'quran':
        return <QuranPage />;
      case 'contact':
        return <ContactPage />;
      case 'login':
        return <LoginPage />;
      case 'register':
        return <RegisterPage />;
      case 'student-apply':
        return <StudentApplyPage />;
      case 'teacher-apply':
        return <TeacherApplyPage />;
      case 'student-portal':
        return <StudentPortal />;
      case 'teacher-portal':
        return <TeacherPortal />;
      case 'admin-portal':
        return <AdminPortal />;
      case 'classroom':
        return <ClassroomPage />;
      default:
        return <HomePage />;
    }
  };

  const showSetupBanner =
    !firebaseConfigured &&
    firebaseStatusMessage &&
    [
      'login',
      'register',
      'student-apply',
      'teacher-apply',
      'student-portal',
      'teacher-portal',
      'admin-portal',
      'classroom',
    ].includes(currentRoute);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#16231F]">
      <Header />
      <main className="flex-1">
        {showSetupBanner && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <StatusAlert
              type="info"
              title="بانتظار ربط مشروع Firebase المستقل للأكاديمية"
              message={firebaseStatusMessage}
            />
          </div>
        )}
        {globalError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <StatusAlert type="error" title="تنبيه في المزامنة" message={globalError} />
          </div>
        )}
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AcademyProvider>
        <AcademyShell />
      </AcademyProvider>
    </ErrorBoundary>
  );
}
