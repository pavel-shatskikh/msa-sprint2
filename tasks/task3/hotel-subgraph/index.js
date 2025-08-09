import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { buildSubgraphSchema } from '@apollo/subgraph';
import gql from 'graphql-tag';

const typeDefs = gql`
  type Hotel @key(fields: "id") {
    id: ID!
    name: String
    city: String
    stars: Int
  }

  type Query {
    hotelsByIds(ids: [ID!]!): [Hotel]
  }
`;

const mockHotels = [
    { id: '1', name: 'test-hotel-1', city: 'Seoul', stars: 5 },
    { id: '2', name: 'test-hotel-2', city: 'Busan', stars: 3 },
    { id: '3', name: 'test-hotel-3', city: 'Daegu', stars: 4 },
];

const resolvers = {
    Hotel: {
        __resolveReference: async ({ id }) => {
            return mockHotels.find(hotel => hotel.id === id);
        },
    },
    Query: {
        hotelsByIds: async (_, { ids }) => {
            return mockHotels.filter(hotel => ids.includes(hotel.id));
        },
    },
};

const server = new ApolloServer({
  schema: buildSubgraphSchema([{ typeDefs, resolvers }]),
});

startStandaloneServer(server, {
  listen: { port: 4002 },
}).then(() => {
  console.log('✅ Hotel subgraph ready at http://localhost:4002/');
});
