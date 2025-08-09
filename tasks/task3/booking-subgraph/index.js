import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { buildSubgraphSchema } from '@apollo/subgraph';
import gql from 'graphql-tag';

const typeDefs = gql`
  extend type Hotel @key(fields: "id") {
     id: ID! @external
  }  
    
  type Booking @key(fields: "id") {
    id: ID!
    userId: String!
    hotelId: String!
    promoCode: String
    discountPercent: Int
    hotel: Hotel
  }

  type Query {
    bookingsByUser(userId: String!): [Booking]
  }

`;

const mockBookings = [
    {
        id: '1',
        userId: '1',
        hotelId: '1',
        promoCode: 'SUMMER10',
        discountPercent: 10,
    },
    {
        id: '2',
        userId: '1',
        hotelId: '2',
        promoCode: 'WINTER5',
        discountPercent: 5,
    },
    {
        id: '3',
        userId: '2',
        hotelId: '3',
        promoCode: null,
        discountPercent: 0,
    },
];

const resolvers = {
    Query: {
        bookingsByUser: async (_, {userId}, {req}) => {
            const currentUserId = (req.headers['userid'] || '').trim();
            if (!currentUserId) {
                throw new Error('Access denied: missing userid header');
            }

            if (currentUserId !== String(userId)) {
                throw new Error('Access denied: user mismatch');
            }
            return mockBookings.filter((booking) => booking.userId === userId);
        },
    },
    Booking: {
        __resolveReference: (ref) => {
            return mockBookings.find((booking) => booking.id === ref.id);
        },
        hotel: (booking) => {
            return { __typename: "Hotel", id: booking.hotelId };
        }
    },
};

const server = new ApolloServer({
  schema: buildSubgraphSchema([{ typeDefs, resolvers }]),
});

startStandaloneServer(server, {
  listen: { port: 4001 },
  context: async ({ req }) => ({ req }),
}).then(() => {
  console.log('✅ Booking subgraph ready at http://localhost:4001/');
});
