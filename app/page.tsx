import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Users, Clock, Shield } from 'lucide-react'

export default function HomePage() {

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <div className="text-2xl font-bold text-white">RoomBook</div>
          <div className="flex gap-4">
            <Button variant="ghost" className="text-slate-300 hover:text-white">
              Sign In
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container grid min-h-[calc(100vh-80px)] items-center grid-cols-1 lg:grid-cols-2 gap-12 py-20">
        <div className="space-y-6">
          <div className="space-y-4">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Smart Room Booking for Modern Teams
            </h1>
            <p className="text-xl text-slate-400">
              Manage meeting rooms, conference spaces, and resources with real-time availability,
              instant confirmations, and seamless collaboration.
            </p>
          </div>

          <div className="flex gap-4">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 gap-2">
              <Calendar className="h-5 w-5" />
              Start Booking
            </Button>
            <Button size="lg" variant="outline" className="border-slate-600 text-white hover:bg-slate-800">
              Learn More
            </Button>
          </div>

          <div className="flex gap-8 pt-8">
            <div>
              <div className="text-3xl font-bold text-white">500+</div>
              <div className="text-slate-400">Companies using</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">10k+</div>
              <div className="text-slate-400">Bookings monthly</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">99.9%</div>
              <div className="text-slate-400">Uptime</div>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition-colors">
            <CardHeader>
              <Calendar className="h-8 w-8 text-blue-400 mb-2" />
              <CardTitle className="text-white">Smart Calendar</CardTitle>
              <CardDescription className="text-slate-400">
                Visual room availability with instant booking
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition-colors">
            <CardHeader>
              <Clock className="h-8 w-8 text-green-400 mb-2" />
              <CardTitle className="text-white">Real-time Sync</CardTitle>
              <CardDescription className="text-slate-400">
                Instant updates when rooms are booked
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition-colors">
            <CardHeader>
              <Users className="h-8 w-8 text-purple-400 mb-2" />
              <CardTitle className="text-white">Team Collaboration</CardTitle>
              <CardDescription className="text-slate-400">
                Message and coordinate within bookings
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition-colors">
            <CardHeader>
              <Shield className="h-8 w-8 text-orange-400 mb-2" />
              <CardTitle className="text-white">Role-based Access</CardTitle>
              <CardDescription className="text-slate-400">
                Control permissions by team role
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <section className="border-t border-slate-700 bg-slate-800/50 py-20">
        <div className="container text-center space-y-6">
          <h2 className="text-4xl font-bold text-white">
            Ready to streamline your room bookings?
          </h2>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Join hundreds of companies that trust RoomBook for efficient space management
          </p>
          <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
            Start Your Free Trial
          </Button>
        </div>
      </section>
    </main>
  )
}
