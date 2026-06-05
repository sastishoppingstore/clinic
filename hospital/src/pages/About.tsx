import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Award, Heart, Users, Target, ChevronRight, HeartPulse } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";

const values = [
  { icon: Heart, title: "Compassion", desc: "We treat every patient with empathy, dignity, and respect" },
  { icon: Award, title: "Excellence", desc: "Striving for the highest standards in medical care" },
  { icon: Users, title: "Teamwork", desc: "Collaborative approach for comprehensive patient care" },
  { icon: Target, title: "Integrity", desc: "Honest, transparent, and ethical in all we do" },
];

export default function About() {
  return (
    <PublicLayout>
      <section className="bg-blue-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">About ApexCare Hospital</h1>
          <p className="text-blue-100 max-w-2xl">Dedicated to providing exceptional healthcare services with compassion and innovation since 1995.</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img src="/hospital-hero.jpg" alt="ApexCare Hospital" className="rounded-2xl shadow-lg w-full object-cover h-72" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-blue-900 mb-4">Our Story</h2>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Founded in 1995, ApexCare General Hospital has grown from a small clinic to a multi-specialty 
                healthcare center serving thousands of patients annually. Our commitment to quality care 
                and patient satisfaction has made us one of the most trusted names in healthcare.
              </p>
              <p className="text-gray-600 mb-6 leading-relaxed">
                With state-of-the-art infrastructure, advanced diagnostic facilities, and a team of 
                dedicated medical professionals, we provide comprehensive healthcare services ranging 
                from preventive care to complex surgeries.
              </p>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-blue-700">50+</p>
                  <p className="text-sm text-gray-600">Doctors</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-700">100+</p>
                  <p className="text-sm text-gray-600">Beds</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-700">25+</p>
                  <p className="text-sm text-gray-600">Years</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900 mb-3">Our Core Values</h2>
            <p className="text-gray-600">The principles that guide everything we do</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <v.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-blue-900 mb-2">{v.title}</h3>
                <p className="text-sm text-gray-600">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-800 to-blue-900 rounded-2xl p-8 lg:p-12 text-white text-center">
            <HeartPulse className="w-12 h-12 mx-auto mb-4 text-blue-300" />
            <h2 className="text-3xl font-bold mb-4">Need Medical Assistance?</h2>
            <p className="text-blue-100 mb-8 max-w-xl mx-auto">
              Our team of expert doctors is ready to help. Book an appointment today or visit our emergency ward.
            </p>
            <Button asChild size="lg" className="bg-white text-blue-900 hover:bg-blue-50 font-semibold">
              <Link to="/appointment">Book Appointment <ChevronRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
