import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import AdminPanel from "./components/AdminPanel";
import BookingModal from "./components/BookingModal";

function BookingTestHarness() {
  const [bookings, setBookings] = useState([]);

  const saveBooking = async (booking) => {
    const savedBooking = { ...booking, _id: "booking-1" };
    setBookings((currentBookings) => [savedBooking, ...currentBookings]);
    return savedBooking;
  };

  return (
    <>
      <BookingModal
        isOpen
        onClose={() => {}}
        bookings={bookings}
        onBookingCreated={saveBooking}
      />
      <output data-testid="booking-count">{bookings.length}</output>
      {bookings.map((booking) => (
        <output key={booking.name} data-testid="saved-booking">
          {booking.name} {booking.paymentMethod}
        </output>
      ))}
    </>
  );
}

test("creates a booking after completing payment", async () => {
  render(<BookingTestHarness />);

  fireEvent.change(screen.getByPlaceholderText("Your Name"), {
    target: { value: "Alex" },
  });
  fireEvent.change(screen.getByPlaceholderText("Mobile Number"), {
    target: { value: "9876543210" },
  });
  fireEvent.change(screen.getByPlaceholderText("Car Brand"), {
    target: { value: "BMW" },
  });
  fireEvent.change(screen.getByPlaceholderText("Car Model"), {
    target: { value: "X5" },
  });
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "Full Service" },
  });
  fireEvent.change(screen.getByDisplayValue(""), {
    target: { value: "2026-08-25" },
  });
  fireEvent.click(screen.getByRole("button", { name: /proceed to payment/i }));
  await act(async () => {
    fireEvent.click(screen.getByLabelText("GPay"));
    fireEvent.click(screen.getByRole("button", { name: /pay now/i }));
  });

  expect(screen.getByTestId("booking-count")).toHaveTextContent("1");
  expect(screen.getByTestId("saved-booking")).toHaveTextContent("Alex GPay");
  expect(screen.getByText(/booking successful/i)).toBeInTheDocument();
});

test("renders shared bookings in the admin panel", () => {
  render(
    <AdminPanel
      bookings={[
        {
          name: "Alex",
          mobile: "9876543210",
          carBrand: "BMW",
          carModel: "X5",
          serviceType: "Full Service",
          deliveryDate: "2026-08-25",
          advance: 1000,
          paymentMethod: "GPay",
        },
      ]}
      reviews={[]}
    />
  );

  expect(screen.getByText("Alex")).toBeInTheDocument();
  expect(screen.getByText("2026-08-25")).toBeInTheDocument();
  expect(screen.getByText("GPay")).toBeInTheDocument();
  expect(screen.getByText("₹1000")).toBeInTheDocument();
});
