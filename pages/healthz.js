export default function Health() {
  return null;
}
export const getServerSideProps = async ({res}) => {
  res.setHeader('Content-Type', 'application/json');
  res.statusCode = 200;
  res.end(JSON.stringify({ ok: true, version: "1.0" }));
  return { props: {} };
};
