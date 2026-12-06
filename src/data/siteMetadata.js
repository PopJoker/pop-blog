const siteMetadata = {
  title: 'PopJ0ker | Dev Blog',
  author: 'Maverick Tu',
  headerTitle: 'PopJ0ker Workshop',
  description: 'Code, Notes, and Dev Journals.',
  language: 'zh-TW',
  ogImage: '/static/images/twitter-card.png',
  twitterCard: 'summary_large_image',
  email: 'mavericktu0@gmail.com',
  github: 'https://github.com/PopJoker',
  x: 'https://x.com/JokerPop19',
  facebook: 'https://www.facebook.com/daniel.tu.988',
  youtube: 'https://www.youtube.com/@MaverickTu-i8e',
  linkedin: 'https://www.linkedin.com/in/maverick-tu-b055a13b3/',
  threads: 'https://www.threads.net/@mt.loop.d_b_duble_g',
  instagram: 'https://www.instagram.com/mt.loop.d_b_duble_g/',
  comments: {
    provider: 'giscus',
    giscusConfig: {
      repo: import.meta.env.PUBLIC_GISCUS_REPO || 'PopJoker/pop-blog',
      repositoryId: import.meta.env.PUBLIC_GISCUS_REPOSITORY_ID || 'R_kgDOWIXrYA',
      category: import.meta.env.PUBLIC_GISCUS_CATEGORY || 'General',
      categoryId: import.meta.env.PUBLIC_GISCUS_CATEGORY_ID || 'DIC_kwDOWIXrYM4DMxHb',
      mapping: 'pathname',
      reactions: '1',
      metadata: '0',
      theme: 'light',
      darkTheme: 'transparent_dark',
      lang: 'zh-TW', // 改為繁體中文
      inputPosition: 'top', // 留言框放在上面更直觀
    },
  },
}

export default siteMetadata
