import BlogInfo from "./BlogInfo";

export default function Page({ params }: { params: { id: string } }) {
  const { id } = params;
  return <BlogInfo id={id} />;
}