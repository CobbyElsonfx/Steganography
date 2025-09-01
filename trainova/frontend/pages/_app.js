import '../styles/globals.css'
import Head from 'next/head'
import { AuthProvider } from '../contexts/AuthContext'
import Layout from '../components/Layout'

function MyApp({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Head>
        <title>TrainovaCampus - Educational Platform for Ghanaian Students</title>
        <meta name="description" content="Comprehensive educational platform for Ghanaian students in Colleges of Education, Nursing Training Colleges, SHS, and JHS. Access exam prep, project resources, and educational content." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta name="keywords" content="Ghana, education, students, JHS, SHS, nursing, college, exam prep, projects, quizzes" />
        <meta property="og:title" content="TrainovaCampus - Educational Platform for Ghanaian Students" />
        <meta property="og:description" content="Access exam prep, project resources, and educational content tailored for Ghanaian students." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://trainovacampus.com" />
      </Head>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </AuthProvider>
  )
}

export default MyApp
