// This creates a dynamic sitemap.xml for better SEO
// NextJS will generate this at /sitemap.xml

function generateSiteMap(posts, quizzes, projects) {
  const staticPages = [
    '',
    'about',
    'contact',
    'privacy',
    'terms',
    'blogs',
    'quizzes', 
    'projects'
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
     ${staticPages.map((page) => {
       return `
       <url>
           <loc>https://trainovacampus.com/${page}</loc>
           <lastmod>${new Date().toISOString()}</lastmod>
           <changefreq>weekly</changefreq>
           <priority>${page === '' ? '1.0' : '0.8'}</priority>
       </url>
     `;
     }).join('')}
     ${posts.map((post) => {
       return `
       <url>
           <loc>https://trainovacampus.com/blogs/${post.slug}</loc>
           <lastmod>${new Date(post.updated_at || post.created_at).toISOString()}</lastmod>
           <changefreq>monthly</changefreq>
           <priority>0.7</priority>
       </url>
     `;
     }).join('')}
     ${quizzes.map((quiz) => {
       return `
       <url>
           <loc>https://trainovacampus.com/quizzes/${quiz.id}</loc>
           <lastmod>${new Date(quiz.updated_at || quiz.created_at).toISOString()}</lastmod>
           <changefreq>monthly</changefreq>
           <priority>0.6</priority>
       </url>
     `;
     }).join('')}
   </urlset>
 `;
}

function SiteMap() {
  // getServerSideProps will do the heavy lifting
}

export async function getServerSideProps({ res }) {
  // We make API requests to get blog posts, quizzes, and projects
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  
  try {
    // Fetch blogs
    const blogsResponse = await fetch(`${apiUrl}/api/blogs?limit=1000`);
    const blogsData = await blogsResponse.json();
    const blogs = blogsData.blogs || [];

    // Fetch quizzes 
    const quizzesResponse = await fetch(`${apiUrl}/api/quizzes?limit=1000`);
    const quizzesData = await quizzesResponse.json();
    const quizzes = quizzesData.quizzes || [];

    // Fetch projects (public ones only)
    const projectsResponse = await fetch(`${apiUrl}/api/projects?limit=1000`);
    const projectsData = await projectsResponse.json();
    const projects = projectsData.projects || [];

    // Generate the XML sitemap with the blog posts data
    const sitemap = generateSiteMap(blogs, quizzes, projects);

    res.setHeader('Content-Type', 'text/xml');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate');
    
    // Send the XML to the browser
    res.write(sitemap);
    res.end();

    return {
      props: {},
    };
  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    // Generate minimal sitemap if API fails
    const staticSitemap = generateSiteMap([], [], []);
    res.setHeader('Content-Type', 'text/xml');
    res.write(staticSitemap);
    res.end();

    return {
      props: {},
    };
  }
}

export default SiteMap;
