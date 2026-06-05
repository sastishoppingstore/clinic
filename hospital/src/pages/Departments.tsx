import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Stethoscope, Heart, Bone, FlaskConical, Pill, Siren, Baby, Scissors, ChevronRight } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/providers/trpc";

const iconMap: Record<string, React.ElementType> = {
  Stethoscope, Heart, Bone, FlaskConical, Pill, Siren, Baby, Scissors,
};

export default function Departments() {
  const { data: departments } = trpc.department.list.useQuery();

  return (
    <PublicLayout>
      <section className="bg-blue-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Our Departments</h1>
          <p className="text-blue-100 max-w-2xl">
            Comprehensive medical specialties with advanced technology and expert doctors
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {departments?.map((dept) => {
              const Icon = iconMap[dept.icon || "Stethoscope"] || Stethoscope;
              return (
                <Card key={dept.id} className="group hover:shadow-lg transition-shadow border-blue-100">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: dept.color + "20" }}>
                      <Icon className="w-6 h-6" style={{ color: dept.color }} />
                    </div>
                    <h3 className="font-semibold text-blue-900 mb-2">{dept.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{dept.description}</p>
                    <Link to="/doctors" className="text-sm text-blue-600 font-medium flex items-center gap-1 hover:underline">
                      View Doctors <ChevronRight className="w-3 h-3" />
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
