import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";
import { USER_ROLE } from "../../types";

const router = Router();

router.post('/', auth(USER_ROLE.attendee, USER_ROLE.organizer), bookingController.bookEventTicket);
router.get('/', auth(USER_ROLE.attendee, USER_ROLE.organizer), bookingController.getUserBooking);
router.patch('/:id/cancel',auth(USER_ROLE.attendee, USER_ROLE.organizer) , bookingController.cancelBooking);

export const bookingRoute = router;