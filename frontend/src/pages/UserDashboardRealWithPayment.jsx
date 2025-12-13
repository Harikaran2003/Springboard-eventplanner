  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [selectedEventForFeedback, setSelectedEventForFeedback] = useState(null);
  const [userFeedback, setUserFeedback] = useState([]);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentMethod: 'Credit Card'
  });