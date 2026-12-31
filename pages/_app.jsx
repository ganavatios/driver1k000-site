import { Open_Sans } from 'next/font/google'
import '../styles/globals.css'
import 'leaflet/dist/leaflet.css'

const openSans = Open_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-open-sans' })

export default function App({ Component, pageProps }) {
  return (
    <div className={`${openSans.variable} font-sans`}>
      <Component {...pageProps} />
    </div>
  )
}
