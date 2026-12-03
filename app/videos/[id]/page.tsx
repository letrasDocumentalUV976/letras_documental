import Index from "@/views/informationMovie/Index";

const Page = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const { from } = await searchParams;

  if (from === "movies") {
    return <Index backHref="/movies" backLabel="Volver a Películas" />;
  }

  return <Index />;
};

export default Page;
