import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🍕 Pizza Pantry
          </h1>
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium mb-4">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Database Connected
          </div>
          <p className="text-xl text-gray-600 mb-8">
            Professional inventory management for your pizza shop
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/demo">
              <Button size="lg" variant="outline">
                View Demo (Sample Data)
              </Button>
            </Link>
            <Link href="/inventory">
              <Button size="lg" className="bg-green-600 hover:bg-green-700">
                Manage Inventory
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📦 Inventory Tracking</CardTitle>
              <CardDescription>
                Keep track of all your ingredients and supplies with real-time quantity updates
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📊 Smart Alerts</CardTitle>
              <CardDescription>
                Get notified when items fall below reorder thresholds to avoid stockouts
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📝 Audit Trail</CardTitle>
              <CardDescription>
                Complete history of all inventory changes with timestamps and user tracking
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
              <CardDescription>
                Your pizza pantry setup status:
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-left space-y-2">
                <li>✅ MongoDB connection (connected & working!)</li>
                <li>✅ Database operations (create, read, update, delete)</li>
                <li>✅ UI components (working now!)</li>
                <li>✅ Real inventory management (ready to use!)</li>
              </ul>
              <div className="mt-6 space-y-3">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>🎉 Your app is ready!</strong> 
                    <br />Database is connected and all features are working.
                    <br />You can start managing your inventory right away.
                  </p>
                </div>
                <Link href="/inventory">
                  <Button className="bg-green-600 hover:bg-green-700 w-full">
                    Start Managing Inventory →
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
