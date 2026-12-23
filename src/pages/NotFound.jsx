import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { FileQuestion, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="mb-6 bg-gray-100 p-5 rounded-full text-navy-900">
        <FileQuestion className="w-12 h-12" />
      </div>
      <h1 className="text-3xl md:text-4xl font-extrabold text-navy-950 mb-3">Page Not Found</h1>
      <p className="text-gray-500 mb-8 max-w-md text-base">
        The page you are looking for does not exist or has been removed.
      </p>
      <div className="flex gap-4">
        <Button onClick={() => navigate(-1)} variant="outline" className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Go Back
        </Button>
        <Link to="/">
          <Button>Return to Home</Button>
        </Link>
      </div>
    </div>
  )
}
