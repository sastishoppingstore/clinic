import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, Mail, MapPin, Clock, ChevronRight, Navigation } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";

export default function Contact() {
  return (
    <PublicLayout>
      <section className="bg-blue-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
          <p className="text-blue-100 max-w-2xl">
            Get in touch with us for appointments, enquiries, or emergencies
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div>
              <h2 className="text-2xl font-bold text-blue-900 mb-6">Contact Information</h2>
              <div className="space-y-4">
                <Card className="border-blue-100">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900">Phone</h4>
                      <p className="text-sm text-gray-600">Emergency: +91 98765 43210</p>
                      <p className="text-sm text-gray-600">Reception: +91 98765 43211</p>
                      <p className="text-sm text-gray-600">Appointment: +91 98765 43212</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-blue-100">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900">Email</h4>
                      <p className="text-sm text-gray-600">info@apexcarehospital.com</p>
                      <p className="text-sm text-gray-600">appointments@apexcarehospital.com</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-blue-100">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900">Address</h4>
                      <p className="text-sm text-gray-600">123 Hospital Road, Near City Center</p>
                      <p className="text-sm text-gray-600">New Delhi - 110001, India</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-blue-100">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900">Working Hours</h4>
                      <p className="text-sm text-gray-600">OPD: 9:00 AM - 8:00 PM (Mon-Sat)</p>
                      <p className="text-sm text-gray-600">Emergency: 24/7 Open</p>
                      <p className="text-sm text-gray-600">Pharmacy: 24/7 Open</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Map & CTA */}
            <div>
              <h2 className="text-2xl font-bold text-blue-900 mb-6">Location Map</h2>
              <Card className="border-blue-100 mb-6">
                <CardContent className="p-0">
                  <div className="w-full h-80 bg-blue-50 flex items-center justify-center rounded-lg">
                    <div className="text-center">
                      <Navigation className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                      <p className="text-gray-600 mb-2">123 Hospital Road, New Delhi</p>
                      <Button asChild variant="outline" className="border-blue-600 text-blue-700">
                        <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer">
                          Open in Google Maps
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="bg-blue-50 rounded-xl p-6">
                <h3 className="font-semibold text-blue-900 mb-2">Need Immediate Help?</h3>
                <p className="text-sm text-gray-600 mb-4">
                  For emergencies, please call our 24/7 helpline or visit the emergency ward directly.
                </p>
                <div className="flex gap-3">
                  <Button asChild className="bg-red-600 hover:bg-red-700">
                    <a href="tel:+919876543210">
                      <Phone className="w-4 h-4 mr-1" /> Emergency Call
                    </a>
                  </Button>
                  <Button asChild className="bg-blue-700 hover:bg-blue-800">
                    <Link to="/appointment">
                      Book Appointment <ChevronRight className="w-4 h-4 ml-1" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
