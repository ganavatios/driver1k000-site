import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function Root() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/en/')
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen     bg-brand-snow">
          <div className="text-center text-brand-text">
            <div className="w-12 h-12 border-4 border-brand-mist border-t-brand-yellow rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm">Redirecting... / Redirigiendo...</p>
      </div>
    </div>
  )
}
