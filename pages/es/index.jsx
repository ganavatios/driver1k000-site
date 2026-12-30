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
        <link rel="canonical" href="https://www.ganavatios.com/es/" />
        <link rel="alternate" hrefLang="es" href="https://www.ganavatios.com/es/" />
        <link rel="alternate" hrefLang="en" href="https://www.ganavatios.com/en/" />
        <link rel="alternate" hrefLang="x-default" href="https://www.ganavatios.com/en/" />
        <meta property="og:url" content="https://www.ganavatios.com/es/" />
        <meta property="og:title" content={t.metaTitle} />
        <meta property="og:description" content={t.metaDescription} />
        <meta property="og:image" content="https://www.ganavatios.com/logo.png" />
      </Head>
      <TrackCoverage lang="es" />
    </>
  )
}
