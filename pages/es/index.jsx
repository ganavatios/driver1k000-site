import Head from 'next/head'
import TrackCoverage from '../../components/TrackCoverage'
import t from '../../lang/track-es.json'

export default function EsPage() {
  return (
    <>
      <Head>
        <title>{t.metaTitle}</title>
        <meta name="description" content={t.metaDescription} />
        <meta name="language" content="Spanish" />
        <link rel="canonical" href="https://driver1k000-site.vercel.app/es/" />
        <link rel="alternate" hrefLang="es" href="https://driver1k000-site.vercel.app/es/" />
        <link rel="alternate" hrefLang="en" href="https://driver1k000-site.vercel.app/en/" />
        <link rel="alternate" hrefLang="x-default" href="https://driver1k000-site.vercel.app/en/" />
        <meta property="og:url" content="https://driver1k000-site.vercel.app/es/" />
        <meta property="og:title" content={t.metaTitle} />
        <meta property="og:description" content={t.metaDescription} />
        <meta property="og:image" content="https://driver1k000-site.vercel.app/logo.png" />
      </Head>
      <TrackCoverage lang="es" />
    </>
  )
}
