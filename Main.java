import java.sql.*;
import java.util.*;

public class Main {

    static final String URL = "jdbc:mysql://localhost:3306/bus_booking";
    static final String USER = "root";
    static final String PASSWORD = "User_16_";

    public static void main(String[] args) {

        try {

            // LOAD JDBC DRIVER
            Class.forName("com.mysql.cj.jdbc.Driver");

            try (
                    Connection con = DriverManager.getConnection(URL, USER, PASSWORD);
                    Scanner sc = new Scanner(System.in)
            ) {

                while (true) {

                    System.out.println("\n===== BUS RESERVATION SYSTEM =====");

                    System.out.println("1. Ticket Booking");
                    System.out.println("2. Ticket Cancellation");
                    System.out.println("3. View Ticket Details");
                    System.out.println("4. Exit");

                    System.out.print("Enter Choice: ");

                    int choice = sc.nextInt();

                    switch (choice) {

                        case 1:
                            bookTicket(con, sc);
                            break;

                        case 2:
                            cancelTicket(con, sc);
                            break;

                        case 3:
                            viewTicket(con, sc);
                            break;

                        case 4:
                            System.out.println("Thank You!");
                            return;

                        default:
                            System.out.println("Invalid Choice!");
                    }
                }

            }

        } catch (Exception e) {

            e.printStackTrace();
        }
    }

    // GENERATE RANDOM PNR
    static int generatePNR() {

        Random random = new Random();

        return 10000 + random.nextInt(90000);
    }

    // BOOK TICKET
    static void bookTicket(Connection con,
                           Scanner sc)
            throws SQLException {

        // LOCATION
        System.out.println("\nSelect Location:");

        System.out.println("1. Chennai");
        System.out.println("2. Mumbai");
        System.out.println("3. Delhi");
        System.out.println("4. Bangalore");
        System.out.println("5. Hyderabad");

        int locChoice = sc.nextInt();

        String location = "";

        switch (locChoice) {

            case 1:
                location = "Chennai";
                break;

            case 2:
                location = "Mumbai";
                break;

            case 3:
                location = "Delhi";
                break;

            case 4:
                location = "Bangalore";
                break;

            case 5:
                location = "Hyderabad";
                break;

            default:
                System.out.println("Invalid Location!");
                return;
        }

        // BUS
        System.out.println("\nSelect Bus:");

        System.out.println("1. B1");
        System.out.println("2. B2");

        int busChoice = sc.nextInt();

        String busName = "";

        if (busChoice == 1) {

            busName = "B1";

        } else if (busChoice == 2) {

            busName = "B2";

        } else {

            System.out.println("Invalid Bus!");
            return;
        }

        // CATEGORY
        System.out.println("\nSelect Bus Category:");

        System.out.println("1. Seating");
        System.out.println("2. Sleeper");

        int categoryChoice = sc.nextInt();

        String category = "";
        int price = 0;

        if (categoryChoice == 1) {

            category = "Seating";

            if (busName.equals("B1")) {

                price = 1000;

            } else {

                price = 800;
            }

        } else if (categoryChoice == 2) {

            category = "Sleeper";

            if (busName.equals("B1")) {

                price = 2500;

            } else {

                price = 1500;
            }

        } else {

            System.out.println("Invalid Category!");
            return;
        }

        // DISPLAY SEATS
        displaySeats(con, location, busName, category);

        // ENTER SEAT
        System.out.print("\nEnter Seat (e.g., U1 / L5 / S1): ");

        String seatNo = sc.next().toUpperCase();

        // CHECK SEAT AVAILABILITY
        String checkQuery =
                "SELECT * FROM bookings " +
                "WHERE location=? " +
                "AND bus_name=? " +
                "AND category=? " +
                "AND seat_no=? " +
                "AND status='BOOKED'";

        PreparedStatement checkPs =
                con.prepareStatement(checkQuery);

        checkPs.setString(1, location);
        checkPs.setString(2, busName);
        checkPs.setString(3, category);
        checkPs.setString(4, seatNo);

        ResultSet rs = checkPs.executeQuery();

        if (rs.next()) {

            System.out.println("Seat already booked!");
            return;
        }

        sc.nextLine();

        // USER DETAILS
        System.out.print("Enter Name: ");
        String name = sc.nextLine();

        System.out.print("Enter Mail ID: ");
        String email = sc.nextLine();

        System.out.print("Enter Phone No: ");
        String phone = sc.nextLine();

        System.out.print("Enter Gender (M/F): ");
        String gender = sc.nextLine();

        // GENERATE PNR
        int pnr = generatePNR();

        // INSERT QUERY
        String insertQuery =
                "INSERT INTO bookings " +
                "(pnr,location,bus_name,category,seat_no,passenger_name,email,phone,gender,price,status) " +
                "VALUES(?,?,?,?,?,?,?,?,?,?,?)";

        PreparedStatement ps =
                con.prepareStatement(insertQuery);

        ps.setInt(1, pnr);
        ps.setString(2, location);
        ps.setString(3, busName);
        ps.setString(4, category);
        ps.setString(5, seatNo);
        ps.setString(6, name);
        ps.setString(7, email);
        ps.setString(8, phone);
        ps.setString(9, gender);
        ps.setInt(10, price);
        ps.setString(11, "BOOKED");

        ps.executeUpdate();

        // CONFIRMATION
        System.out.println("\n====== BOOKING CONFIRMED ======");

        System.out.println("PNR Number : " + pnr);
        System.out.println("Name       : " + name);
        System.out.println("Location   : " + location);
        System.out.println("Bus Name   : " + busName);
        System.out.println("Category   : " + category);
        System.out.println("Seat       : " + seatNo);
        System.out.println("Phone No   : " + phone);
        System.out.println("Price      : ₹" + price);
        System.out.println("Status     : BOOKED");
    }

    // DISPLAY SEATS
    static void displaySeats(Connection con,
                             String location,
                             String busName,
                             String category)
            throws SQLException {

        HashSet<String> bookedSeats =
                new HashSet<>();

        String query =
                "SELECT seat_no FROM bookings " +
                "WHERE location=? " +
                "AND bus_name=? " +
                "AND category=? " +
                "AND status='BOOKED'";

        PreparedStatement ps =
                con.prepareStatement(query);

        ps.setString(1, location);
        ps.setString(2, busName);
        ps.setString(3, category);

        ResultSet rs = ps.executeQuery();

        while (rs.next()) {

            bookedSeats.add(rs.getString("seat_no"));
        }

        System.out.println("\n========== SEATS ==========\n");

        // SEATING
        if (category.equals("Seating")) {

            for (int i = 1; i <= 20; i++) {

                String seat = "S" + i;

                if (bookedSeats.contains(seat)) {

                    System.out.print(seat + "(B) ");

                } else {

                    System.out.print(seat + "(E) ");
                }

                if (i % 4 == 0)
                    System.out.println();
            }

        } else {

            // UPPER BERTH
            System.out.println("UPPER BERTH:\n");

            for (int i = 1; i <= 10; i++) {

                String seat = "U" + i;

                if (bookedSeats.contains(seat)) {

                    System.out.print(seat + "(B) ");

                } else {

                    System.out.print(seat + "(E) ");
                }

                if (i % 3 == 0)
                    System.out.println();
            }

            System.out.println();

            // LOWER BERTH
            System.out.println("\nLOWER BERTH:\n");

            for (int i = 1; i <= 10; i++) {

                String seat = "L" + i;

                if (bookedSeats.contains(seat)) {

                    System.out.print(seat + "(B) ");

                } else {

                    System.out.print(seat + "(E) ");
                }

                if (i % 3 == 0)
                    System.out.println();
            }
        }

        System.out.println();
    }

    // VIEW TICKET
    static void viewTicket(Connection con,
                           Scanner sc)
            throws SQLException {

        System.out.print("\nEnter PNR Number: ");

        int pnr = sc.nextInt();

        String query =
                "SELECT * FROM bookings WHERE pnr=?";

        PreparedStatement ps =
                con.prepareStatement(query);

        ps.setInt(1, pnr);

        ResultSet rs = ps.executeQuery();

        if (rs.next()) {

            System.out.println("\n====== TICKET DETAILS ======");

            System.out.println("PNR Number : " + rs.getInt("pnr"));
            System.out.println("Name       : " + rs.getString("passenger_name"));
            System.out.println("Mail ID    : " + rs.getString("email"));
            System.out.println("Phone No   : " + rs.getString("phone"));
            System.out.println("Location   : " + rs.getString("location"));
            System.out.println("Bus Name   : " + rs.getString("bus_name"));
            System.out.println("Category   : " + rs.getString("category"));
            System.out.println("Seat       : " + rs.getString("seat_no"));
            System.out.println("Gender     : " + rs.getString("gender"));
            System.out.println("Price      : ₹" + rs.getInt("price"));
            System.out.println("Status     : " + rs.getString("status"));

        } else {

            System.out.println("Ticket Not Found!");
        }
    }

    // CANCEL TICKET
    static void cancelTicket(Connection con,
                             Scanner sc)
            throws SQLException {

        System.out.print("\nEnter PNR Number: ");

        int pnr = sc.nextInt();

        // CHECK PNR
        String checkQuery =
                "SELECT status FROM bookings WHERE pnr=?";

        PreparedStatement checkPs =
                con.prepareStatement(checkQuery);

        checkPs.setInt(1, pnr);

        ResultSet rs = checkPs.executeQuery();

        if (rs.next()) {

            String currentStatus =
                    rs.getString("status");

            // ALREADY CANCELLED
            if (currentStatus.equalsIgnoreCase("CANCELLED")) {

                System.out.println("Ticket already cancelled!");

                return;
            }

            // UPDATE STATUS
            String updateQuery =
                    "UPDATE bookings " +
                    "SET status='CANCELLED' " +
                    "WHERE pnr=?";

            PreparedStatement ps =
                    con.prepareStatement(updateQuery);

            ps.setInt(1, pnr);

            int rows = ps.executeUpdate();

            if (rows > 0) {

                System.out.println("Ticket Cancelled Successfully!");
                System.out.println("Status Updated To CANCELLED");
            }

        } else {

            System.out.println("Invalid PNR Number!");
        }
    }
}