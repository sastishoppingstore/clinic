import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Clock, Search } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/providers/trpc";

export default function LabTests() {
  const { data: tests, isLoading } = trpc.labTest.list.useQuery();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const categories = [...new Set(tests?.map((t) => t.category) || [])];

  const filtered = tests?.filter((t) => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.testCode.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "all" || t.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <PublicLayout>
      <section className="bg-blue-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Laboratory Tests</h1>
          <p className="text-blue-100 max-w-2xl">
            Comprehensive diagnostic tests with accurate results and fast turnaround time
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-4 mb-8">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tests..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Loading tests...</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered?.map((test) => (
                <Card key={test.id} className="border-blue-100 hover:shadow-md transition">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        <FlaskConical className="w-5 h-5 text-blue-600" />
                      </div>
                      <Badge variant="secondary">{test.category}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{test.testCode}</p>
                    <h3 className="font-semibold text-blue-900 mb-2">{test.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{test.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-700 font-bold">Rs. {test.price}</span>
                      <span className="flex items-center gap-1 text-gray-500">
                        <Clock className="w-3 h-3" /> {test.turnaroundTime}
                      </span>
                    </div>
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