import { Resource, resourceMetadata, type ResourceProps } from "@/components/midnight/resource";
import { specialistServices } from "@/data/resources";
export const dynamicParams = false;
export function generateStaticParams() {
  return specialistServices.map(({ slug }) => ({ slug }));
}
export async function generateMetadata(props: ResourceProps) {
  return resourceMetadata("services", props);
}
export default function Page({ params }: ResourceProps) {
  return <Resource params={params} category="services" />;
}
