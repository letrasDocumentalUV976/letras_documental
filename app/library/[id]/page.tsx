import Index from "@/views/informationBook/Index";

const Page = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const { from } = await searchParams;

  if (from === "books") {
    return <Index backHref="/books" backLabel="Volver a Libros" />;
  }

  return <Index />;
};

export default Page;
