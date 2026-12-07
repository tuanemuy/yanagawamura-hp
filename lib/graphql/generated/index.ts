import type * as Types from "./schema";

import type { DocumentTypeDecoration } from "@graphql-typed-document-node/core";
import {
  useQuery,
  useInfiniteQuery,
  type UseQueryOptions,
  type UseInfiniteQueryOptions,
  type InfiniteData,
} from "@tanstack/react-query";

function fetcher<TData, TVariables>(
  query: TypedDocumentString<unknown, unknown>,
  variables?: TVariables,
) {
  return async (): Promise<TData> => {
    const res = await fetch(
      process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT as string,
      {
        method: "POST",
        ...{ headers: { "Content-Type": "application/json" } },
        body: JSON.stringify({ query, variables }),
      },
    );

    const json = await res.json();

    if (json.errors) {
      const { message } = json.errors[0];

      throw new Error(message);
    }

    return json.data;
  };
}
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
export type GetCategoriesQueryVariables = Exact<{
  post_type_slug?: Array<string> | string | null | undefined;
}>;

export type GetCategoriesQuery = {
  category: Array<{ id: number; slug: string; name: string }>;
};

export type GetCategorizedPostsQueryVariables = Exact<{
  category_id: number;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  order_by?:
    | Array<Types.Post_Order_By>
    | Types.Post_Order_By
    | null
    | undefined;
  post_type_slug?: Array<string> | string | null | undefined;
}>;

export type GetCategorizedPostsQuery = {
  post_type: Array<{ id: number; slug: string; name: string }>;
  category_by_pk: {
    id: number;
    slug: string;
    name: string;
    posts: Array<{
      id: any;
      title: string;
      created_at: any;
      category: { id: number; slug: string; name: string };
      tags: Array<{ tag: { id: number; slug: string; name: string } }>;
      revisions: Array<{
        id: any;
        created_at: any;
        values: Array<{
          id: any;
          field_id: any;
          field: { id: any; slug: string; name: string };
          text: { body: string } | null;
          numeric: { body: any } | null;
          integer: { body: number } | null;
          media: {
            body: {
              id: any;
              name: string;
              url: string;
              media_type: string;
              size: number | null;
            };
          } | null;
          post: {
            body: {
              id: any;
              title: string;
              created_at: any;
              revisions: Array<{
                id: any;
                created_at: any;
                values: Array<{
                  id: any;
                  field_id: any;
                  field: { id: any; slug: string; name: string };
                  text: { body: string } | null;
                  numeric: { body: any } | null;
                  integer: { body: number } | null;
                  media: {
                    body: {
                      id: any;
                      name: string;
                      url: string;
                      media_type: string;
                      size: number | null;
                    };
                  } | null;
                  post: { body: { id: any; title: string } } | null;
                  timestamp: { body: any } | null;
                  boolean: { body: boolean } | null;
                }>;
              }>;
            };
          } | null;
          timestamp: { body: any } | null;
          boolean: { body: boolean } | null;
        }>;
      }>;
      post_type: { id: number; slug: string; name: string };
    }>;
    posts_aggregate: { aggregate: { count: number } | null };
  } | null;
};

export type GetMediaQueryVariables = Exact<{
  id: any;
}>;

export type GetMediaQuery = {
  media_by_pk: {
    id: any;
    name: string;
    url: string;
    media_type: string;
    created_at: any;
    files: Array<{
      id: any;
      label: string;
      url: string;
      firebase_path: string;
    }>;
  } | null;
};

export type GetPostQueryVariables = Exact<{
  id: any;
}>;

export type GetPostQuery = {
  post_by_pk: {
    id: any;
    title: string;
    category_id: number;
    created_at: any;
    deleted_at: any;
    category: { id: number; slug: string; name: string };
    tags: Array<{ tag: { id: number; slug: string; name: string } }>;
    revisions: Array<{
      id: any;
      created_at: any;
      values: Array<{
        id: any;
        field_id: any;
        field: { id: any; slug: string; name: string };
        text: { body: string } | null;
        numeric: { body: any } | null;
        integer: { body: number } | null;
        media: {
          body: {
            id: any;
            name: string;
            url: string;
            media_type: string;
            created_at: any;
            files: Array<{
              id: any;
              label: string;
              url: string;
              firebase_path: string;
            }>;
          };
        } | null;
        post: {
          body: {
            id: any;
            title: string;
            created_at: any;
            revisions: Array<{
              id: any;
              created_at: any;
              values: Array<{
                id: any;
                field_id: any;
                field: { id: any; slug: string; name: string };
                text: { body: string } | null;
                numeric: { body: any } | null;
                integer: { body: number } | null;
                media: {
                  body: {
                    id: any;
                    name: string;
                    url: string;
                    media_type: string;
                    created_at: any;
                    files: Array<{
                      id: any;
                      label: string;
                      url: string;
                      firebase_path: string;
                    }>;
                  };
                } | null;
                post: { body: { id: any; title: string } } | null;
                timestamp: { body: any } | null;
                boolean: { body: boolean } | null;
              }>;
            }>;
          };
        } | null;
        timestamp: { body: any } | null;
        boolean: { body: boolean } | null;
      }>;
    }>;
    post_type: {
      id: number;
      slug: string;
      name: string;
      fields: Array<{
        id: any;
        slug: string;
        name: string;
        field_type_id: number;
        required: boolean;
        multiple: boolean;
        order: number;
        field_post_type_id: number | null;
        field_type: {
          id: number;
          slug: string;
          name: string;
          order: number;
          is_post: boolean;
        };
        field_post_type: { id: number; slug: string; name: string } | null;
      }>;
    };
  } | null;
};

export type GetPostsQueryVariables = Exact<{
  post_type_slug?: Array<string> | string | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  order_by?:
    | Array<Types.Post_Order_By>
    | Types.Post_Order_By
    | null
    | undefined;
}>;

export type GetPostsQuery = {
  post_type: Array<{ id: number; slug: string; name: string }>;
  post: Array<{
    id: any;
    title: string;
    created_at: any;
    category: { id: number; slug: string; name: string };
    tags: Array<{ tag: { id: number; slug: string; name: string } }>;
    revisions: Array<{
      id: any;
      created_at: any;
      values: Array<{
        id: any;
        field_id: any;
        field: { id: any; slug: string; name: string };
        text: { body: string } | null;
        numeric: { body: any } | null;
        integer: { body: number } | null;
        media: {
          body: {
            id: any;
            name: string;
            url: string;
            media_type: string;
            created_at: any;
            files: Array<{
              id: any;
              label: string;
              url: string;
              firebase_path: string;
            }>;
          };
        } | null;
        post: {
          body: {
            id: any;
            title: string;
            created_at: any;
            revisions: Array<{
              id: any;
              created_at: any;
              values: Array<{
                id: any;
                field_id: any;
                field: { id: any; slug: string; name: string };
                text: { body: string } | null;
                numeric: { body: any } | null;
                integer: { body: number } | null;
                media: {
                  body: {
                    id: any;
                    name: string;
                    url: string;
                    media_type: string;
                    created_at: any;
                    files: Array<{
                      id: any;
                      label: string;
                      url: string;
                      firebase_path: string;
                    }>;
                  };
                } | null;
                post: { body: { id: any; title: string } } | null;
                timestamp: { body: any } | null;
                boolean: { body: boolean } | null;
              }>;
            }>;
          };
        } | null;
        timestamp: { body: any } | null;
        boolean: { body: boolean } | null;
      }>;
    }>;
    post_type: { id: number; slug: string; name: string };
  }>;
  post_aggregate: { aggregate: { count: number } | null };
};

export type GetTaggedPostsQueryVariables = Exact<{
  tag_id: number;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  order_by?:
    | Array<Types.Post_Tag_Order_By>
    | Types.Post_Tag_Order_By
    | null
    | undefined;
  post_type_slug?: Array<string> | string | null | undefined;
}>;

export type GetTaggedPostsQuery = {
  post_type: Array<{ id: number; slug: string; name: string }>;
  tag_by_pk: {
    id: number;
    slug: string;
    name: string;
    posts: Array<{
      post: {
        id: any;
        title: string;
        created_at: any;
        category: { id: number; slug: string; name: string };
        tags: Array<{ tag: { id: number; slug: string; name: string } }>;
        revisions: Array<{
          id: any;
          created_at: any;
          values: Array<{
            id: any;
            field_id: any;
            field: { id: any; slug: string; name: string };
            text: { body: string } | null;
            numeric: { body: any } | null;
            integer: { body: number } | null;
            media: {
              body: {
                id: any;
                name: string;
                url: string;
                media_type: string;
                size: number | null;
              };
            } | null;
            post: {
              body: {
                id: any;
                title: string;
                created_at: any;
                revisions: Array<{
                  id: any;
                  created_at: any;
                  values: Array<{
                    id: any;
                    field_id: any;
                    field: { id: any; slug: string; name: string };
                    text: { body: string } | null;
                    numeric: { body: any } | null;
                    integer: { body: number } | null;
                    media: {
                      body: {
                        id: any;
                        name: string;
                        url: string;
                        media_type: string;
                        size: number | null;
                      };
                    } | null;
                    post: { body: { id: any; title: string } } | null;
                    timestamp: { body: any } | null;
                    boolean: { body: boolean } | null;
                  }>;
                }>;
              };
            } | null;
            timestamp: { body: any } | null;
            boolean: { body: boolean } | null;
          }>;
        }>;
        post_type: { id: number; slug: string; name: string };
      };
    }>;
    posts_aggregate: { aggregate: { count: number } | null };
  } | null;
};

export type GetTagsQueryVariables = Exact<{ [key: string]: never }>;

export type GetTagsQuery = {
  tag: Array<{ id: number; slug: string; name: string }>;
};

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<
    DocumentTypeDecoration<TResult, TVariables>["__apiType"]
  >;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}

export const GetCategoriesDocument = new TypedDocumentString(`
    query GetCategories($post_type_slug: [String!] = []) {
  category(
    order_by: { id: asc }
    where: { post_type: { slug: { _in: $post_type_slug } } }
  ) {
    id
    slug
    name
  }
}
    `);

export const useGetCategoriesQuery = <
  TData = GetCategoriesQuery,
  TError = unknown,
>(
  variables?: GetCategoriesQueryVariables,
  options?: Omit<
    UseQueryOptions<GetCategoriesQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<GetCategoriesQuery, TError, TData>["queryKey"];
  },
) => {
  return useQuery<GetCategoriesQuery, TError, TData>({
    queryKey:
      variables === undefined
        ? ["GetCategories"]
        : ["GetCategories", variables],
    queryFn: fetcher<GetCategoriesQuery, GetCategoriesQueryVariables>(
      GetCategoriesDocument,
      variables,
    ),
    ...options,
  });
};

useGetCategoriesQuery.getKey = (variables?: GetCategoriesQueryVariables) =>
  variables === undefined ? ["GetCategories"] : ["GetCategories", variables];

export const useInfiniteGetCategoriesQuery = <
  TData = InfiniteData<GetCategoriesQuery>,
  TError = unknown,
>(
  variables: GetCategoriesQueryVariables,
  options: Omit<
    UseInfiniteQueryOptions<GetCategoriesQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseInfiniteQueryOptions<
      GetCategoriesQuery,
      TError,
      TData
    >["queryKey"];
  },
) => {
  return useInfiniteQuery<GetCategoriesQuery, TError, TData>(
    (() => {
      const { queryKey: optionsQueryKey, ...restOptions } = options;
      return {
        queryKey:
          (optionsQueryKey ?? variables === undefined)
            ? ["GetCategories.infinite"]
            : ["GetCategories.infinite", variables],
        queryFn: (metaData) =>
          fetcher<GetCategoriesQuery, GetCategoriesQueryVariables>(
            GetCategoriesDocument,
            { ...variables, ...(metaData.pageParam ?? {}) },
          )(),
        ...restOptions,
      };
    })(),
  );
};

useInfiniteGetCategoriesQuery.getKey = (
  variables?: GetCategoriesQueryVariables,
) =>
  variables === undefined
    ? ["GetCategories.infinite"]
    : ["GetCategories.infinite", variables];

useGetCategoriesQuery.fetcher = (variables?: GetCategoriesQueryVariables) =>
  fetcher<GetCategoriesQuery, GetCategoriesQueryVariables>(
    GetCategoriesDocument,
    variables,
  );

export const GetCategorizedPostsDocument = new TypedDocumentString(`
    query GetCategorizedPosts($category_id: Int!, $limit: Int = 10, $offset: Int = 0, $order_by: [post_order_by!] = { created_at: desc }, $post_type_slug: [String!] = []) {
  post_type(where: { slug: { _in: $post_type_slug } }) {
    id
    slug
    name
  }
  category_by_pk(id: $category_id) {
    id
    slug
    name
    posts(
      limit: $limit
      offset: $offset
      order_by: $order_by
      where: {
        _and: {
          deleted_at: { _is_null: true }
          post_type: { slug: { _in: $post_type_slug } }
        }
      }
    ) {
      id
      title
      category {
        id
        slug
        name
      }
      tags(order_by: { tag_id: asc }) {
        tag {
          id
          slug
          name
        }
      }
      revisions(order_by: { created_at: desc }) {
        id
        created_at
        values {
          id
          field_id
          field {
            id
            slug
            name
          }
          text {
            body
          }
          numeric {
            body
          }
          integer {
            body
          }
          media {
            body {
              id
              name
              url
              media_type
              size
            }
          }
          post {
            body {
              id
              title
              created_at
              revisions(order_by: { created_at: desc }) {
                id
                created_at
                values {
                  id
                  field_id
                  field {
                    id
                    slug
                    name
                  }
                  text {
                    body
                  }
                  numeric {
                    body
                  }
                  integer {
                    body
                  }
                  media {
                    body {
                      id
                      name
                      url
                      media_type
                      size
                    }
                  }
                  post {
                    body {
                      id
                      title
                    }
                  }
                  timestamp {
                    body
                  }
                  boolean {
                    body
                  }
                }
              }
            }
          }
          timestamp {
            body
          }
          boolean {
            body
          }
        }
      }
      post_type {
        id
        slug
        name
      }
      created_at
    }
    posts_aggregate(
      where: {
        _and: {
          deleted_at: { _is_null: true }
          post_type: { slug: { _in: $post_type_slug } }
        }
      }
    ) {
      aggregate {
        count
      }
    }
  }
}
    `);

export const useGetCategorizedPostsQuery = <
  TData = GetCategorizedPostsQuery,
  TError = unknown,
>(
  variables: GetCategorizedPostsQueryVariables,
  options?: Omit<
    UseQueryOptions<GetCategorizedPostsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetCategorizedPostsQuery,
      TError,
      TData
    >["queryKey"];
  },
) => {
  return useQuery<GetCategorizedPostsQuery, TError, TData>({
    queryKey: ["GetCategorizedPosts", variables],
    queryFn: fetcher<
      GetCategorizedPostsQuery,
      GetCategorizedPostsQueryVariables
    >(GetCategorizedPostsDocument, variables),
    ...options,
  });
};

useGetCategorizedPostsQuery.getKey = (
  variables: GetCategorizedPostsQueryVariables,
) => ["GetCategorizedPosts", variables];

export const useInfiniteGetCategorizedPostsQuery = <
  TData = InfiniteData<GetCategorizedPostsQuery>,
  TError = unknown,
>(
  variables: GetCategorizedPostsQueryVariables,
  options: Omit<
    UseInfiniteQueryOptions<GetCategorizedPostsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseInfiniteQueryOptions<
      GetCategorizedPostsQuery,
      TError,
      TData
    >["queryKey"];
  },
) => {
  return useInfiniteQuery<GetCategorizedPostsQuery, TError, TData>(
    (() => {
      const { queryKey: optionsQueryKey, ...restOptions } = options;
      return {
        queryKey: optionsQueryKey ?? [
          "GetCategorizedPosts.infinite",
          variables,
        ],
        queryFn: (metaData) =>
          fetcher<GetCategorizedPostsQuery, GetCategorizedPostsQueryVariables>(
            GetCategorizedPostsDocument,
            { ...variables, ...(metaData.pageParam ?? {}) },
          )(),
        ...restOptions,
      };
    })(),
  );
};

useInfiniteGetCategorizedPostsQuery.getKey = (
  variables: GetCategorizedPostsQueryVariables,
) => ["GetCategorizedPosts.infinite", variables];

useGetCategorizedPostsQuery.fetcher = (
  variables: GetCategorizedPostsQueryVariables,
) =>
  fetcher<GetCategorizedPostsQuery, GetCategorizedPostsQueryVariables>(
    GetCategorizedPostsDocument,
    variables,
  );

export const GetMediaDocument = new TypedDocumentString(`
    query GetMedia($id: bigint!) {
  media_by_pk(id: $id) {
    id
    name
    url
    media_type
    created_at
    files {
      id
      label
      url
      firebase_path
    }
  }
}
    `);

export const useGetMediaQuery = <TData = GetMediaQuery, TError = unknown>(
  variables: GetMediaQueryVariables,
  options?: Omit<UseQueryOptions<GetMediaQuery, TError, TData>, "queryKey"> & {
    queryKey?: UseQueryOptions<GetMediaQuery, TError, TData>["queryKey"];
  },
) => {
  return useQuery<GetMediaQuery, TError, TData>({
    queryKey: ["GetMedia", variables],
    queryFn: fetcher<GetMediaQuery, GetMediaQueryVariables>(
      GetMediaDocument,
      variables,
    ),
    ...options,
  });
};

useGetMediaQuery.getKey = (variables: GetMediaQueryVariables) => [
  "GetMedia",
  variables,
];

export const useInfiniteGetMediaQuery = <
  TData = InfiniteData<GetMediaQuery>,
  TError = unknown,
>(
  variables: GetMediaQueryVariables,
  options: Omit<
    UseInfiniteQueryOptions<GetMediaQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseInfiniteQueryOptions<
      GetMediaQuery,
      TError,
      TData
    >["queryKey"];
  },
) => {
  return useInfiniteQuery<GetMediaQuery, TError, TData>(
    (() => {
      const { queryKey: optionsQueryKey, ...restOptions } = options;
      return {
        queryKey: optionsQueryKey ?? ["GetMedia.infinite", variables],
        queryFn: (metaData) =>
          fetcher<GetMediaQuery, GetMediaQueryVariables>(GetMediaDocument, {
            ...variables,
            ...(metaData.pageParam ?? {}),
          })(),
        ...restOptions,
      };
    })(),
  );
};

useInfiniteGetMediaQuery.getKey = (variables: GetMediaQueryVariables) => [
  "GetMedia.infinite",
  variables,
];

useGetMediaQuery.fetcher = (variables: GetMediaQueryVariables) =>
  fetcher<GetMediaQuery, GetMediaQueryVariables>(GetMediaDocument, variables);

export const GetPostDocument = new TypedDocumentString(`
    query GetPost($id: bigint!) {
  post_by_pk(id: $id) {
    id
    title
    category_id
    category {
      id
      slug
      name
    }
    tags(order_by: { tag_id: asc }) {
      tag {
        id
        slug
        name
      }
    }
    revisions(order_by: { created_at: desc }) {
      id
      created_at
      values {
        id
        field_id
        field {
          id
          slug
          name
        }
        text {
          body
        }
        numeric {
          body
        }
        integer {
          body
        }
        media {
          body {
            id
            name
            url
            media_type
            created_at
            files {
              id
              label
              url
              firebase_path
            }
          }
        }
        post {
          body {
            id
            title
            created_at
            revisions(order_by: { created_at: desc }) {
              id
              created_at
              values {
                id
                field_id
                field {
                  id
                  slug
                  name
                }
                text {
                  body
                }
                numeric {
                  body
                }
                integer {
                  body
                }
                media {
                  body {
                    id
                    name
                    url
                    media_type
                    created_at
                    files {
                      id
                      label
                      url
                      firebase_path
                    }
                  }
                }
                post {
                  body {
                    id
                    title
                  }
                }
                timestamp {
                  body
                }
                boolean {
                  body
                }
              }
            }
          }
        }
        timestamp {
          body
        }
        boolean {
          body
        }
      }
    }
    post_type {
      id
      slug
      name
      fields(order_by: { order: asc }) {
        id
        slug
        name
        field_type_id
        field_type {
          id
          slug
          name
          order
          is_post
        }
        required
        multiple
        order
        field_post_type_id
        field_post_type {
          id
          slug
          name
        }
      }
    }
    created_at
    deleted_at
  }
}
    `);

export const useGetPostQuery = <TData = GetPostQuery, TError = unknown>(
  variables: GetPostQueryVariables,
  options?: Omit<UseQueryOptions<GetPostQuery, TError, TData>, "queryKey"> & {
    queryKey?: UseQueryOptions<GetPostQuery, TError, TData>["queryKey"];
  },
) => {
  return useQuery<GetPostQuery, TError, TData>({
    queryKey: ["GetPost", variables],
    queryFn: fetcher<GetPostQuery, GetPostQueryVariables>(
      GetPostDocument,
      variables,
    ),
    ...options,
  });
};

useGetPostQuery.getKey = (variables: GetPostQueryVariables) => [
  "GetPost",
  variables,
];

export const useInfiniteGetPostQuery = <
  TData = InfiniteData<GetPostQuery>,
  TError = unknown,
>(
  variables: GetPostQueryVariables,
  options: Omit<
    UseInfiniteQueryOptions<GetPostQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseInfiniteQueryOptions<GetPostQuery, TError, TData>["queryKey"];
  },
) => {
  return useInfiniteQuery<GetPostQuery, TError, TData>(
    (() => {
      const { queryKey: optionsQueryKey, ...restOptions } = options;
      return {
        queryKey: optionsQueryKey ?? ["GetPost.infinite", variables],
        queryFn: (metaData) =>
          fetcher<GetPostQuery, GetPostQueryVariables>(GetPostDocument, {
            ...variables,
            ...(metaData.pageParam ?? {}),
          })(),
        ...restOptions,
      };
    })(),
  );
};

useInfiniteGetPostQuery.getKey = (variables: GetPostQueryVariables) => [
  "GetPost.infinite",
  variables,
];

useGetPostQuery.fetcher = (variables: GetPostQueryVariables) =>
  fetcher<GetPostQuery, GetPostQueryVariables>(GetPostDocument, variables);

export const GetPostsDocument = new TypedDocumentString(`
    query GetPosts($post_type_slug: [String!] = [], $limit: Int = 10, $offset: Int = 0, $order_by: [post_order_by!] = { created_at: desc }) {
  post_type(where: { slug: { _in: $post_type_slug } }) {
    id
    slug
    name
  }
  post(
    limit: $limit
    offset: $offset
    order_by: $order_by
    where: {
      _and: {
        deleted_at: { _is_null: true }
        post_type: { slug: { _in: $post_type_slug } }
      }
    }
  ) {
    id
    title
    category {
      id
      slug
      name
    }
    tags(order_by: { tag_id: asc }) {
      tag {
        id
        slug
        name
      }
    }
    revisions(order_by: { created_at: desc }) {
      id
      created_at
      values {
        id
        field_id
        field {
          id
          slug
          name
        }
        text {
          body
        }
        numeric {
          body
        }
        integer {
          body
        }
        media {
          body {
            id
            name
            url
            media_type
            created_at
            files {
              id
              label
              url
              firebase_path
            }
          }
        }
        post {
          body {
            id
            title
            created_at
            revisions(order_by: { created_at: desc }) {
              id
              created_at
              values {
                id
                field_id
                field {
                  id
                  slug
                  name
                }
                text {
                  body
                }
                numeric {
                  body
                }
                integer {
                  body
                }
                media {
                  body {
                    id
                    name
                    url
                    media_type
                    created_at
                    files {
                      id
                      label
                      url
                      firebase_path
                    }
                  }
                }
                post {
                  body {
                    id
                    title
                  }
                }
                timestamp {
                  body
                }
                boolean {
                  body
                }
              }
            }
          }
        }
        timestamp {
          body
        }
        boolean {
          body
        }
      }
    }
    post_type {
      id
      slug
      name
    }
    created_at
  }
  post_aggregate(
    where: {
      _and: {
        deleted_at: { _is_null: true }
        post_type: { slug: { _in: $post_type_slug } }
      }
    }
  ) {
    aggregate {
      count
    }
  }
}
    `);

export const useGetPostsQuery = <TData = GetPostsQuery, TError = unknown>(
  variables?: GetPostsQueryVariables,
  options?: Omit<UseQueryOptions<GetPostsQuery, TError, TData>, "queryKey"> & {
    queryKey?: UseQueryOptions<GetPostsQuery, TError, TData>["queryKey"];
  },
) => {
  return useQuery<GetPostsQuery, TError, TData>({
    queryKey: variables === undefined ? ["GetPosts"] : ["GetPosts", variables],
    queryFn: fetcher<GetPostsQuery, GetPostsQueryVariables>(
      GetPostsDocument,
      variables,
    ),
    ...options,
  });
};

useGetPostsQuery.getKey = (variables?: GetPostsQueryVariables) =>
  variables === undefined ? ["GetPosts"] : ["GetPosts", variables];

export const useInfiniteGetPostsQuery = <
  TData = InfiniteData<GetPostsQuery>,
  TError = unknown,
>(
  variables: GetPostsQueryVariables,
  options: Omit<
    UseInfiniteQueryOptions<GetPostsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseInfiniteQueryOptions<
      GetPostsQuery,
      TError,
      TData
    >["queryKey"];
  },
) => {
  return useInfiniteQuery<GetPostsQuery, TError, TData>(
    (() => {
      const { queryKey: optionsQueryKey, ...restOptions } = options;
      return {
        queryKey:
          (optionsQueryKey ?? variables === undefined)
            ? ["GetPosts.infinite"]
            : ["GetPosts.infinite", variables],
        queryFn: (metaData) =>
          fetcher<GetPostsQuery, GetPostsQueryVariables>(GetPostsDocument, {
            ...variables,
            ...(metaData.pageParam ?? {}),
          })(),
        ...restOptions,
      };
    })(),
  );
};

useInfiniteGetPostsQuery.getKey = (variables?: GetPostsQueryVariables) =>
  variables === undefined
    ? ["GetPosts.infinite"]
    : ["GetPosts.infinite", variables];

useGetPostsQuery.fetcher = (variables?: GetPostsQueryVariables) =>
  fetcher<GetPostsQuery, GetPostsQueryVariables>(GetPostsDocument, variables);

export const GetTaggedPostsDocument = new TypedDocumentString(`
    query GetTaggedPosts($tag_id: Int!, $limit: Int = 10, $offset: Int = 0, $order_by: [post_tag_order_by!] = { post: { created_at: desc } }, $post_type_slug: [String!] = []) {
  post_type(where: { slug: { _in: $post_type_slug } }) {
    id
    slug
    name
  }
  tag_by_pk(id: $tag_id) {
    id
    slug
    name
    posts(
      limit: $limit
      offset: $offset
      order_by: $order_by
      where: {
        post: {
          _and: {
            deleted_at: { _is_null: true }
            post_type: { slug: { _in: $post_type_slug } }
          }
        }
      }
    ) {
      post {
        id
        title
        category {
          id
          slug
          name
        }
        tags(order_by: { tag_id: asc }) {
          tag {
            id
            slug
            name
          }
        }
        revisions(order_by: { created_at: desc }) {
          id
          created_at
          values {
            id
            field_id
            field {
              id
              slug
              name
            }
            text {
              body
            }
            numeric {
              body
            }
            integer {
              body
            }
            media {
              body {
                id
                name
                url
                media_type
                size
              }
            }
            post {
              body {
                id
                title
                created_at
                revisions(order_by: { created_at: desc }) {
                  id
                  created_at
                  values {
                    id
                    field_id
                    field {
                      id
                      slug
                      name
                    }
                    text {
                      body
                    }
                    numeric {
                      body
                    }
                    integer {
                      body
                    }
                    media {
                      body {
                        id
                        name
                        url
                        media_type
                        size
                      }
                    }
                    post {
                      body {
                        id
                        title
                      }
                    }
                    timestamp {
                      body
                    }
                    boolean {
                      body
                    }
                  }
                }
              }
            }
            timestamp {
              body
            }
            boolean {
              body
            }
          }
        }
        post_type {
          id
          slug
          name
        }
        created_at
      }
    }
    posts_aggregate(
      where: {
        post: {
          _and: {
            deleted_at: { _is_null: true }
            post_type: { slug: { _in: $post_type_slug } }
          }
        }
      }
    ) {
      aggregate {
        count
      }
    }
  }
}
    `);

export const useGetTaggedPostsQuery = <
  TData = GetTaggedPostsQuery,
  TError = unknown,
>(
  variables: GetTaggedPostsQueryVariables,
  options?: Omit<
    UseQueryOptions<GetTaggedPostsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<GetTaggedPostsQuery, TError, TData>["queryKey"];
  },
) => {
  return useQuery<GetTaggedPostsQuery, TError, TData>({
    queryKey: ["GetTaggedPosts", variables],
    queryFn: fetcher<GetTaggedPostsQuery, GetTaggedPostsQueryVariables>(
      GetTaggedPostsDocument,
      variables,
    ),
    ...options,
  });
};

useGetTaggedPostsQuery.getKey = (variables: GetTaggedPostsQueryVariables) => [
  "GetTaggedPosts",
  variables,
];

export const useInfiniteGetTaggedPostsQuery = <
  TData = InfiniteData<GetTaggedPostsQuery>,
  TError = unknown,
>(
  variables: GetTaggedPostsQueryVariables,
  options: Omit<
    UseInfiniteQueryOptions<GetTaggedPostsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseInfiniteQueryOptions<
      GetTaggedPostsQuery,
      TError,
      TData
    >["queryKey"];
  },
) => {
  return useInfiniteQuery<GetTaggedPostsQuery, TError, TData>(
    (() => {
      const { queryKey: optionsQueryKey, ...restOptions } = options;
      return {
        queryKey: optionsQueryKey ?? ["GetTaggedPosts.infinite", variables],
        queryFn: (metaData) =>
          fetcher<GetTaggedPostsQuery, GetTaggedPostsQueryVariables>(
            GetTaggedPostsDocument,
            { ...variables, ...(metaData.pageParam ?? {}) },
          )(),
        ...restOptions,
      };
    })(),
  );
};

useInfiniteGetTaggedPostsQuery.getKey = (
  variables: GetTaggedPostsQueryVariables,
) => ["GetTaggedPosts.infinite", variables];

useGetTaggedPostsQuery.fetcher = (variables: GetTaggedPostsQueryVariables) =>
  fetcher<GetTaggedPostsQuery, GetTaggedPostsQueryVariables>(
    GetTaggedPostsDocument,
    variables,
  );

export const GetTagsDocument = new TypedDocumentString(`
    query GetTags {
  tag(order_by: { id: asc }) {
    id
    slug
    name
  }
}
    `);

export const useGetTagsQuery = <TData = GetTagsQuery, TError = unknown>(
  variables?: GetTagsQueryVariables,
  options?: Omit<UseQueryOptions<GetTagsQuery, TError, TData>, "queryKey"> & {
    queryKey?: UseQueryOptions<GetTagsQuery, TError, TData>["queryKey"];
  },
) => {
  return useQuery<GetTagsQuery, TError, TData>({
    queryKey: variables === undefined ? ["GetTags"] : ["GetTags", variables],
    queryFn: fetcher<GetTagsQuery, GetTagsQueryVariables>(
      GetTagsDocument,
      variables,
    ),
    ...options,
  });
};

useGetTagsQuery.getKey = (variables?: GetTagsQueryVariables) =>
  variables === undefined ? ["GetTags"] : ["GetTags", variables];

export const useInfiniteGetTagsQuery = <
  TData = InfiniteData<GetTagsQuery>,
  TError = unknown,
>(
  variables: GetTagsQueryVariables,
  options: Omit<
    UseInfiniteQueryOptions<GetTagsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseInfiniteQueryOptions<GetTagsQuery, TError, TData>["queryKey"];
  },
) => {
  return useInfiniteQuery<GetTagsQuery, TError, TData>(
    (() => {
      const { queryKey: optionsQueryKey, ...restOptions } = options;
      return {
        queryKey:
          (optionsQueryKey ?? variables === undefined)
            ? ["GetTags.infinite"]
            : ["GetTags.infinite", variables],
        queryFn: (metaData) =>
          fetcher<GetTagsQuery, GetTagsQueryVariables>(GetTagsDocument, {
            ...variables,
            ...(metaData.pageParam ?? {}),
          })(),
        ...restOptions,
      };
    })(),
  );
};

useInfiniteGetTagsQuery.getKey = (variables?: GetTagsQueryVariables) =>
  variables === undefined
    ? ["GetTags.infinite"]
    : ["GetTags.infinite", variables];

useGetTagsQuery.fetcher = (variables?: GetTagsQueryVariables) =>
  fetcher<GetTagsQuery, GetTagsQueryVariables>(GetTagsDocument, variables);
