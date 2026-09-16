package hub

func (h *Hub) Register(c *Client) {
	h.register <- c
}

