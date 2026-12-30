import EditPage from "./EditPage";

export const metadata = {
  title: "Edit Package",
  description: "Manage update studio / freelancar details and their information.",
};

export default async function Page({ params }) {
  const { packageId } = await params;
  return <EditPage packageId={packageId} />;
}