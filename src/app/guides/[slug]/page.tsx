import { Resource, resourceMetadata, type ResourceProps } from "@/components/midnight/resource";
import { guides } from "@/data/resources";
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}
export async function generateMetadata(props: ResourceProps) {
  return resourceMetadata("guides", props);
}
export default function Page({ params }: ResourceProps) {
  return <Resource params={params} category="guides" />;
}
