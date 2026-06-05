import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Stethoscope, Calendar } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/providers/trpc";

export default function Doctors() {
  const { data: doctors, isLoading } = trpc.doctor.list.useQuery();

  return (
    <PublicLayout>
      <section className="bg-blue-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Our Doctors</h1>
          <p className="text-blue-100 max-w-2xl">
            Meet our team of experienced and dedicated medical professionals
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Loading doctors...</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {doctors?.map((doc) => (
                <Card key={doc.id} className="group hover:shadow-lg transition-shadow border-blue-100 overflow-hidden">
                  <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                    {doc.image ? (
                      <img src={doc.image} alt={doc.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-20 h-20 bg-blue-300 rounded-full flex items-center justify-center">
                        <Stethoscope className="w-10 h-10 text-white" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
                      {doc.department?.name}
                    </p>
                    <h3 className="font-semibold text-blue-900 mb-1">{doc.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{doc.specialization}</p>
                    <p className="text-xs text-gray-500 mb-3">{doc.qualification}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-blue-700">
                        Fee: Rs. {doc.consultationFee}
                      </span>
                    </div>
                    <Button asChild className="w-full mt-3 bg-blue-700 hover:bg-blue-800" size="sm">
                      <Link to="/appointment">
                        <Calendar className="w-3 h-3 mr-1" /> Book Appointment
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
