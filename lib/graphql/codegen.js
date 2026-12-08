require("dotenv").config({ quiet: true });

const graphQLEndpoint = process.env.GRAPHQL_ENDPOINT || null;
const hasuraAdminSecret = process.env.HASURA_ADMIN_SECRET || null;

if (graphQLEndpoint && hasuraAdminSecret) {
  const schema = [{}];
  schema[0][graphQLEndpoint] = {
    headers: {
      "x-hasura-admin-secret": hasuraAdminSecret,
      "x-hasura-role": "user",
    },
  };

  module.exports = {
    schema,
    documents: ["./queries/**/*.graphql"],
    overwrite: true,
    generates: {
      "./lib/graphql/generated/schema.ts": {
        plugins: ["typescript"],
        config: {
          defaultScalarType: "any",
        },
      },
      "./lib/graphql/generated/index.ts": {
        plugins: ["typescript-operations", "typescript-react-query"],
        config: {
          importSchemaTypesFrom: "./lib/graphql/generated/schema.ts",
          namespacedImportName: "Types",
          defaultScalarType: "any",
          useTypeImports: true,
          fetcher: {
            endpoint: "process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT",
            fetchParams: { headers: { "Content-Type": "application/json" } },
          },
          reactQueryVersion: 5,
          isReactHook: true,
          exposeQueryKeys: true,
          exposeFetcher: true,
          addInfiniteQuery: true,
        },
      },
      "./lib/graphql/graphql.schema.json": {
        plugins: ["introspection"],
      },
    },
  };
} else {
  console.log("Error: Some required environment variables are missing.");
}
