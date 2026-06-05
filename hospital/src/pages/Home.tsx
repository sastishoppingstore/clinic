import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Stethoscope, Heart, Bone, FlaskConical, Pill, Siren, Baby, Scissors,
  Ambulance, Clock, Users, Award, Phone, ChevronRight, Star, MapPin
} from "lucide-react";
import PublicLayout from "@/components/PublicLayout";

const services = [
  { icon: Stethoscope, title: "General OPD", desc: "Comprehensive outpatient care for all ages" },
  { icon: Heart, title: "Gynecology", desc: "Women's health & maternity services" },
  { icon: Bone, title: "Orthopedics", title2: "(Haddi Jod)", desc: "Bone & joint specialist care" },
  { icon: FlaskConical, title: "Laboratory", desc: "All diagnostic tests & reports" },
  { icon: Pill, title: "Pharmacy", desc: "24/7 medicine & prescription services" },
  { icon: Siren, title: "Emergency", desc: "Round-the-clock emergency care" },
  { icon: Baby, title: "Pediatrics", desc: "Specialized child healthcare" },
  { icon: Scissors, title: "Surgery", desc: "General & specialized surgeries" },
];

const stats = [
  { icon: Users, value: "50+", label: "Expert Doctors" },
  { icon: Award, value: "25+", label: "Years Experience" },
  { icon: Ambulance, value: "10K+", label: "Patients Treated" },
  { icon: Clock, value: "24/7", label: "Emergency Care" },
];

export default function Home() {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src="/hospital-hero.jpg" alt="Hospital" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold mb-6 animate-pulse">
              <Siren className="w-4 h-4" /> 24/7 Emergency Available
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6">
              Your Health Is Our <span className="text-blue-300">Top Priority</span>
            </h1>
            <p className="text-lg text-blue-100 mb-8 leading-relaxed">
              ApexCare General Hospital provides world-class healthcare with advanced technology, 
              experienced doctors, and compassionate care for you and your family.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="bg-white text-blue-900 hover:bg-blue-50 font-semibold">
                <Link to="/appointment">
                  Book Appointment <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                <Link to="/doctors">Meet Our Doctors</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Banner */}
      <section className="bg-red-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold">Emergency Helpline</p>
                <p className="text-red-100 text-sm">+91 98765 43210 (Toll Free)</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full">
                <Ambulance className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold">Ambulance Service</p>
                <p className="text-red-100 text-sm">Available 24/7 - Just Call</p>
              </div>
            </div>
            <Button asChild className="bg-white text-red-600 hover:bg-red-50 font-semibold">
              <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">
                WhatsApp Now
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-blue-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <Card key={idx} className="bg-white border-none shadow-sm">
                <CardContent className="p-6 text-center">
                  <stat.icon className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <p className="text-3xl font-bold text-blue-900">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900 mb-3">Our Services</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Comprehensive healthcare services under one roof with modern facilities and expert care
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, idx) => (
              <Card key={idx} className="group hover:shadow-lg transition-shadow border-blue-100">
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-100 transition">
                    <service.icon className="w-7 h-7 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-blue-900 mb-1">
                    {service.title} {service.title2}
                  </h3>
                  <p className="text-sm text-gray-600">{service.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button asChild variant="outline" className="border-blue-600 text-blue-700">
              <Link to="/departments">View All Departments <ChevronRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="/doctors-team.jpg"
                alt="Our Medical Team"
                className="rounded-2xl shadow-lg w-full object-cover h-80"
              />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-blue-900 mb-4">
                Why Choose ApexCare Hospital?
              </h2>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-900">Expert Medical Team</h4>
                    <p className="text-sm text-gray-600">50+ experienced doctors across all specialties</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <FlaskConical className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-900">Advanced Technology</h4>
                    <p className="text-sm text-gray-600">State-of-the-art diagnostic and surgical equipment</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <Heart className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-900">Patient-Centered Care</h4>
                    <p className="text-sm text-gray-600">Compassionate treatment with personalized attention</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-900">Accessible Location</h4>
                    <p className="text-sm text-gray-600">Easily reachable with ample parking space</p>
                  </div>
                </div>
              </div>
              <Button asChild className="mt-6 bg-blue-700 hover:bg-blue-800">
                <Link to="/about">Learn More About Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Room Preview */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <h2 className="text-3xl font-bold text-blue-900 mb-4">
                Comfortable Patient Rooms
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Our hospital offers clean, comfortable, and well-equipped patient rooms designed 
                for faster recovery. From General Ward to Private Rooms and ICU, we provide 
                the best care environment for every patient's needs.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <Card className="bg-blue-50 border-none">
                  <CardContent className="p-4">
                    <p className="font-semibold text-blue-900">General Ward</p>
                    <p className="text-sm text-gray-600">Rs. 800/day</p>
                  </CardContent>
                </Card>
                <Card className="bg-blue-50 border-none">
                  <CardContent className="p-4">
                    <p className="font-semibold text-blue-900">Private Room</p>
                    <p className="text-sm text-gray-600">Rs. 2500/day</p>
                  </CardContent>
                </Card>
                <Card className="bg-blue-50 border-none">
                  <CardContent className="p-4">
                    <p className="font-semibold text-blue-900">ICU</p>
                    <p className="text-sm text-gray-600">Rs. 5000/day</p>
                  </CardContent>
                </Card>
                <Card className="bg-blue-50 border-none">
                  <CardContent className="p-4">
                    <p className="font-semibold text-blue-900">Maternity</p>
                    <p className="text-sm text-gray-600">Rs. 2000/day</p>
                  </CardContent>
                </Card>
              </div>
              <Button asChild variant="outline" className="border-blue-600 text-blue-700">
                <Link to="/contact">Enquire Now</Link>
              </Button>
            </div>
            <div className="order-1 lg:order-2">
              <img
                src="/hospital-room.jpg"
                alt="Patient Room"
                className="rounded-2xl shadow-lg w-full object-cover h-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900 mb-3">What Patients Say</h2>
            <p className="text-gray-600">Real experiences from our valued patients</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "Ramesh Kumar", text: "Excellent service! The doctors and staff were very caring. My father's surgery went perfectly smooth." },
              { name: "Sunita Devi", text: "The maternity ward is wonderful. Delivered my baby here with complete peace of mind." },
              { name: "Amit Sharma", text: "Best orthopedic care in the city. Dr. Kumar's treatment saved me from surgery." },
            ].map((t, i) => (
              <Card key={i} className="bg-white border-none shadow-sm">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 text-sm mb-4 italic">"{t.text}"</p>
                  <p className="font-semibold text-blue-900 text-sm">{t.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-blue-800 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Book Your Appointment?</h2>
          <p className="text-blue-100 mb-8 max-w-xl mx-auto">
            Consult with our expert doctors. Book online in just 2 minutes and skip the waiting queue.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="bg-white text-blue-900 hover:bg-blue-50 font-semibold">
              <Link to="/appointment">Book Online Now</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
              <a href="tel:+919876543210">
                <Phone className="w-4 h-4 mr-2" /> Call Us
              </a>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
